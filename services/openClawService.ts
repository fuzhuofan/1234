
import { SystemConfig, RiskAnalysisResult, AlertItem, ChartDataPoint, ReportData } from "../types";
import { searchNews, CrawledItem } from "./crawlerService";

// Helper: Robust JSON Parser
const cleanAndParseJSON = (text: string): any => {
  // 1. Remove Markdown code blocks
  let clean = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  // 2. Extract JSON object from text (find first '{' and last '}')
  const firstOpen = clean.indexOf('{');
  const lastClose = clean.lastIndexOf('}');
  
  if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
    clean = clean.substring(firstOpen, lastClose + 1);
  }
  
  try {
    return JSON.parse(clean);
  } catch (e) {
    console.error("JSON Parse Error. Raw text:", text);
    throw new Error("Failed to parse JSON from AI response.");
  }
};

// Base API Call Wrapper
export const callOpenClawAI = async (
  prompt: string,
  config: SystemConfig,
  systemPrompt: string = "You are a helpful financial AI assistant."
): Promise<string> => {
  if (!config.apiKey) {
    throw new Error("API Key is missing. Please configure it in Settings.");
  }

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        stream: false,
        temperature: 0.3 // Precise output
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error: ${response.status} ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  } catch (error: any) {
    console.error("OpenClaw API Call Failed:", error);
    throw error;
  }
};

// --- NEW AGENT MODE ---
// 1. Accepts a Subject Name
// 2. Crawls Real-time News
// 3. Synthesizes a Profile
export const runAgentAnalysis = async (
    subjectName: string, 
    config: SystemConfig,
    onProgress?: (step: string) => void
): Promise<RiskAnalysisResult> => {
    
    // Step 1: Active Discovery (Real-time Search)
    onProgress?.(`正在全网检索关于“${subjectName}”的最新情报...`);
    let newsItems: CrawledItem[] = [];
    try {
        newsItems = await searchNews(subjectName);
    } catch (e) {
        console.warn("Search failed, proceeding with empty context");
    }

    if (newsItems.length === 0) {
        onProgress?.(`未发现公开新闻，Agent 正在尝试深度分析主体名称...`);
    } else {
        onProgress?.(`检索成功！发现 ${newsItems.length} 条相关实时资讯，Agent 正在阅读...`);
    }

    // Prepare Context for LLM
    const context = newsItems.map((n, i) => `${i+1}. [${n.pubDate}] ${n.title} (${n.source})`).join('\n');
    const fullPrompt = `Target Subject: "${subjectName}"
    Current Time: ${new Date().toLocaleString()}
    
    Real-time News Context (Crawled Just Now):
    ${context || "No recent specific news found. Please analyze based on your internal knowledge base regarding this entity type."}
    
    Task: Build a comprehensive Credit & Reputation Risk Profile for a Small/Medium Bank based on the above real-time intelligence.`;

    // Step 2: Agent Reasoning
    onProgress?.(`Agent 正在进行信贷与信誉双维度的风险研判与决策生成...`);
    
    // Call existing logic with the enriched prompt
    return analyzeTextWithAI(fullPrompt, config);
};


// Wraps the LLM call with the Risk Profile Schema
export const analyzeTextWithAI = async (text: string, config: SystemConfig): Promise<RiskAnalysisResult> => {
  const systemPrompt = `You are "Lingxiu Agent", a Senior Risk Control Expert for a Small/Medium Bank.
  
  Your goal: Generate a "Credit & Reputation Risk Profile" for the target subject based on the provided text/news.
  
  Rules:
  1. Identify the Subject clearly.
  2. If news mentions specific negative events (default, lawsuit, price drop, negative public opinion, regulatory penalties), Risk Score should be HIGH (70-100).
  3. If news is neutral/positive, Risk Score should be LOW/MEDIUM.
  4. Provide explicit Decision Advice focusing on Credit and Reputation.
  
  Output STRICT JSON ONLY. Do not start with "Here is...".
  Format:
  {
    "profile": {
      "profileId": "UUID",
      "subjectId": "Extracted Name",
      "subjectType": "Enterprise" | "Person",
      "riskScore": 0-100,
      "riskLevel": "High" | "Medium" | "Low",
      "riskTrend": "Rising" | "Stable" | "Declining",
      "confidence": 0.0-1.0,
      "dimensions": {
        "creditRisk": 0-100,
        "marketRisk": 0-100,
        "operationalRisk": 0-100,
        "complianceRisk": 0-100,
        "brandRisk": 0-100
      },
      "decisionAdvice": {
        "creditGranting": "Approve" | "Cautious" | "Reject",
        "postLoanManagement": "Normal" | "Watchlist" | "EarlyRepayment",
        "complianceReview": true/false
      },
      "summary": "Synthesized summary of the real-time news...",
      "lastUpdated": "YYYY-MM-DD HH:mm:ss"
    },
    "activeStrategy": "Actionable advice based on the news...",
    "knowledgeGraph": {
      "nodes": [{"id": "Main", "group": 1, "value": 10, "label": "Name"}],
      "links": []
    }
  }`;

  try {
    const jsonString = await callOpenClawAI(text, config, systemPrompt);
    return cleanAndParseJSON(jsonString) as RiskAnalysisResult;
  } catch (error) {
    console.error("Parsing Risk Analysis Failed:", error);
    throw new Error("AI Agent Response Invalid.");
  }
};

export const generateRiskReport = async (analysis: RiskAnalysisResult, config: SystemConfig): Promise<ReportData> => {
    const systemPrompt = `You are a CRO. Write a Due Diligence Report based on this profile. Format in Markdown.`;
    try {
        const content = await callOpenClawAI(`Profile: ${JSON.stringify(analysis)}`, config, systemPrompt);
        return {
            id: `RPT-${Date.now()}`,
            title: `主体风险尽调报告-${analysis.profile.subjectId}`,
            generatedAt: new Date().toLocaleString(),
            content: content
        };
    } catch (error) {
        throw new Error("Report generation failed.");
    }
};

export const generateDashboardDataWithAI = async (config: SystemConfig): Promise<any> => {
  const systemPrompt = `You are a backend API. Return ONLY a valid JSON object. Do not add any explanation.
  Structure:
  {
    "riskSubjects": [{"id": "...", "name": "...", "score": 80, "trend": "Rising", "advice": "...", "industry": "...", "riskLevel": "High"}],
    "riskDistribution": [{"name": "...", "value": 10}],
    "portfolioRiskTrend": [{"time": "...", "riskScore": 50}]
  }
  Generate mock data for a financial risk system.`;

  try {
    const jsonString = await callOpenClawAI("Generate dashboard data", config, systemPrompt);
    return cleanAndParseJSON(jsonString);
  } catch (e) { 
    console.error("Dashboard Data Generation Failed", e);
    throw e; 
  }
};

export const checkRiskAlertsWithAI = async (config: SystemConfig): Promise<AlertItem | null> => {
    const systemPrompt = `Identify a SUBJECT whose risk profile has CHANGED significantly.
    Output STRICT JSON ONLY:
    {
       "subjectName": "Name",
       "triggerEvent": "Event description",
       "riskLevel": "High",
       "trendChange": "Up",
       "suggestion": "Freeze assets immediately"
    }`;
  
    try {
      const jsonString = await callOpenClawAI("Detect profile changes.", config, systemPrompt);
      const data = cleanAndParseJSON(jsonString);
      return {
         id: `ALT-${Date.now().toString().slice(-8)}`,
         timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
         subjectName: data.subjectName,
         triggerEvent: data.triggerEvent,
         riskLevel: data.riskLevel,
         trendChange: data.trendChange,
         status: 'Pending',
         suggestion: data.suggestion
      };
    } catch (error) {
      return null;
    }
  };

// ... Legacy mock functions kept for compatibility ...
export const generateStreamingDataWithAI = async (keywords: string, config: SystemConfig): Promise<Array<{type: 'QUOTE'|'NEWS', source: string, title: string, sentiment: string, value?: number}>> => {
     return [];
};
export const analyzeSentimentBatch = async (titles: string[], config: SystemConfig): Promise<Array<{title: string, sentiment: string}>> => {
    return titles.map(t => ({ title: t, sentiment: 'Neutral' }));
};
