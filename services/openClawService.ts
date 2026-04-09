import { SystemConfig, RiskAnalysisResult, AlertItem, ChartDataPoint, ReportData } from "../types";

const API_BASE_URL = "http://localhost:3001/api";

const getAuthToken = () => localStorage.getItem("lingxiu_token");

export const runAgentAnalysis = async (
    subjectName: string, 
    config: SystemConfig,
    onProgress?: (step: string) => void
): Promise<RiskAnalysisResult> => {
    try {
        onProgress?.(`正在全网检索关于"${subjectName}"的最新情报...`);
        
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/analysis/run-agent`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-auth-token": token || ""
            },
            body: JSON.stringify({ subjectName, config })
        });
        
        if (!response.ok) {
            throw new Error('Failed to run agent analysis');
        }
        
        onProgress?.(`Agent 正在进行信贷与信誉双维度的风险研判与决策生成...`);
        const result = await response.json();
        return result as RiskAnalysisResult;
    } catch (error) {
        console.error("Agent analysis failed:", error);
        throw error;
    }
};

export const analyzeTextWithAI = async (text: string, config: SystemConfig): Promise<RiskAnalysisResult> => {
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/analysis/run-agent`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-auth-token": token || ""
            },
            body: JSON.stringify({ subjectName: text, config })
        });
        
        if (!response.ok) {
            throw new Error('Failed to analyze text');
        }
        
        const result = await response.json();
        return result as RiskAnalysisResult;
    } catch (error) {
        console.error("Text analysis failed:", error);
        throw error;
    }
};

export const generateRiskReport = async (analysis: RiskAnalysisResult, config: SystemConfig): Promise<ReportData> => {
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/analysis/generate-report`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-auth-token": token || ""
            },
            body: JSON.stringify({ analysis, config })
        });
        
        if (!response.ok) {
            throw new Error('Failed to generate report');
        }
        
        const result = await response.json();
        return result as ReportData;
    } catch (error) {
        console.error("Report generation failed:", error);
        throw error;
    }
};

export const generateDashboardDataWithAI = async (config: SystemConfig): Promise<any> => {
    try {
        // Use data from data center service instead of AI-generated data
        const { dataCenterService } = require('./dataCenterService');
        const stats = await dataCenterService.getStats();
        const highRiskCompanies = await dataCenterService.getHighRiskCompanies();
        
        return {
            riskSubjects: highRiskCompanies.slice(0, 5).map((company: any) => ({
                id: company.id,
                name: company.name,
                score: company.riskScore,
                trend: company.riskTrend,
                advice: company.riskLevel === 'High' ? '高风险，建议加强监控' : '中等风险，建议关注',
                industry: company.industry,
                riskLevel: company.riskLevel
            })),
            riskDistribution: stats.riskDistribution,
            portfolioRiskTrend: stats.trendData.map((item: any) => ({
                time: item.time,
                riskScore: item.score
            }))
        };
    } catch (e) { 
        console.error("Dashboard Data Generation Failed", e);
        throw e; 
    }
};

export const checkRiskAlertsWithAI = async (config: SystemConfig): Promise<AlertItem | null> => {
    try {
        const token = getAuthToken();
        const response = await fetch(`${API_BASE_URL}/alerts/check`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-auth-token": token || ""
            },
            body: JSON.stringify({ config })
        });
        
        if (!response.ok) {
            throw new Error('Failed to check alerts');
        }
        
        const result = await response.json();
        return result as AlertItem;
    } catch (error) {
        console.error("Alert check failed:", error);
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

// For compatibility with existing code
export const callOpenClawAI = async (
  prompt: string,
  config: SystemConfig,
  systemPrompt: string = "You are a helpful financial AI assistant."
): Promise<string> => {
  // This function is now a placeholder for compatibility
  throw new Error("callOpenClawAI is no longer directly supported. Use runAgentAnalysis instead.");
};