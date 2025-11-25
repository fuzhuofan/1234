import { SystemConfig, AnalysisResult, AlertItem, ChartDataPoint } from "../types";

export const callSiliconFlowAI = async (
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
        temperature: 0.7 
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error: ${response.status} ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  } catch (error: any) {
    console.error("SiliconFlow API Call Failed:", error);
    throw error;
  }
};

export const analyzeTextWithAI = async (text: string, config: SystemConfig): Promise<AnalysisResult> => {
  const systemPrompt = `You are "Lingxiu", an expert financial risk control AI. 
  Analyze the provided Chinese financial text. 
  Output strictly valid JSON (no markdown code blocks) matching the following structure:
  {
    "summary": "Brief summary in Chinese",
    "sentimentScore": float (-1.0 to 1.0, e.g. -0.85),
    "riskLevel": "High" | "Medium" | "Low",
    "riskCategory": "Risk Category Name (e.g. 信用风险)",
    "mitigationAdvice": "Actionable advice in Chinese",
    "entities": [
      {"name": "Entity Name", "type": "Company"|"Person"|"Product"|"Regulatory", "sentiment": float}
    ]
  }`;

  try {
    const jsonString = await callSiliconFlowAI(text, config, systemPrompt);
    const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson) as AnalysisResult;
  } catch (error) {
    console.error("Parsing Analysis Failed:", error);
    throw new Error("Failed to analyze text or parse AI response.");
  }
};

export const generateStreamingDataWithAI = async (keywords: string, config: SystemConfig): Promise<Array<{type: 'QUOTE'|'NEWS', source: string, title: string, sentiment: string, value?: number}>> => {
    const systemPrompt = `You are a financial data aggregator engine. 
    Generate a mix of 4 items: 
    1. "NEWS" from sources like Weibo/Xueqiu/Caixin regarding keywords: "${keywords}".
    2. "QUOTE" (Stock Market Quotes) simulating Tushare API data for relevant sectors.
    
    Output strictly valid JSON list:
    [
      {"type": "NEWS", "source": "Weibo", "title": "Headline", "sentiment": "Positive"|"Negative"|"Neutral"},
      {"type": "QUOTE", "source": "Tushare", "title": "StockName (Code)", "value": 12.34, "sentiment": "Neutral"}
    ]
    Use realistic decimal numbers for quotes.`;
    
    try {
        const jsonString = await callSiliconFlowAI("Generate streaming data batch.", config, systemPrompt);
        const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanJson);
    } catch (error) {
        console.warn("Streaming data generation failed.", error);
        return [];
    }
};

export const generateDashboardDataWithAI = async (config: SystemConfig): Promise<{
  newsCount: number;
  newsGrowth: number;
  alertCount: number;
  alertGrowth: number;
  riskData: {name: string, value: number}[];
  chartData: ChartDataPoint[];
}> => {
  const systemPrompt = `You are the backend engine for a Financial Risk Monitoring System.
  Generate realistic dashboard metrics and a short trend of sentiment data for today.
  
  IMPORTANT: 
  - Use floating point numbers with 2 decimals for realistic financial data (e.g., 12450.32, 12.54%).
  - Risk values should be specific (e.g., 412.56 not 400).
  - Chart data should show fluctuating sentiment over time.
  
  Output strictly valid JSON (no markdown):
  {
    "newsCount": float (e.g. 13240.12),
    "newsGrowth": float (e.g. 12.54),
    "alertCount": integer (e.g. 87),
    "alertGrowth": float (e.g. 3.21),
    "riskData": [
      {"name": "市场风险", "value": float},
      {"name": "信用风险", "value": float},
      {"name": "声誉风险", "value": float},
      {"name": "法律合规", "value": float}
    ],
    "chartData": [
       {"time": "09:00", "positive": float, "negative": float, "neutral": float},
       {"time": "10:00", "positive": float, "negative": float, "neutral": float},
       {"time": "11:00", "positive": float, "negative": float, "neutral": float},
       {"time": "12:00", "positive": float, "negative": float, "neutral": float},
       {"time": "13:00", "positive": float, "negative": float, "neutral": float}
    ]
  }`;

  try {
    const jsonString = await callSiliconFlowAI("Generate current dashboard status.", config, systemPrompt);
    const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Dashboard AI generation failed:", error);
    throw error;
  }
};

export const checkRiskAlertsWithAI = async (config: SystemConfig): Promise<AlertItem | null> => {
  const systemPrompt = `You are a real-time risk monitor. 
  Decide if there is a NEW financial risk alert right now based on market volatility.
  Return NULL if no significant risk, or a valid JSON object if there is a risk.
  Probability of risk: 40%.
  
  Output strictly valid JSON (no markdown) OR "null":
  {
     "title": "Alert Title in Chinese (e.g. XX Bank Bond Default)",
     "source": "Source Name (e.g. Eastmoney)",
     "riskLevel": "High"|"Medium"
  }`;

  try {
    const jsonString = await callSiliconFlowAI("Check for new risks.", config, systemPrompt);
    const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
    if (cleanJson.toLowerCase() === 'null') return null;
    
    const data = JSON.parse(cleanJson);
    return {
       id: `ALT-${Date.now().toString().slice(-8)}`,
       timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
       title: data.title,
       source: data.source,
       riskLevel: data.riskLevel,
       blockchainHash: '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
       status: 'Pending'
    };
  } catch (error) {
    // console.warn("No alert generated or error", error);
    return null;
  }
};

// Kept for backward compatibility if needed, though checkRiskAlertsWithAI is preferred for monitoring
export const generateAlertWithAI = async (config: SystemConfig): Promise<AlertItem> => {
    const alert = await checkRiskAlertsWithAI(config);
    if (alert) return alert;
    // Force an alert if the check returned null (for manual test button)
    return {
       id: `ALT-${Date.now().toString().slice(-8)}`,
       timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
       title: "市场剧烈波动预警 (Manual Trigger)",
       source: "System Monitor",
       riskLevel: "High",
       blockchainHash: '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
       status: 'Pending'
    };
};