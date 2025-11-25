import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { AnalysisResult } from "../types";

// Define the response schema for structured output
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "A brief summary of the financial news text in Chinese." },
    sentimentScore: { type: Type.NUMBER, description: "A float between -1 (very negative) and 1 (very positive)." },
    riskLevel: { type: Type.STRING, enum: ["High", "Medium", "Low"], description: "The assessed risk level." },
    riskCategory: { type: Type.STRING, description: "The category of risk (e.g., 市场风险, 信用风险, 声誉风险)." },
    mitigationAdvice: { type: Type.STRING, description: "Actionable advice for a bank risk manager in Chinese." },
    entities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["Company", "Person", "Product", "Regulatory"] },
          sentiment: { type: Type.NUMBER }
        }
      }
    }
  },
  required: ["summary", "sentimentScore", "riskLevel", "riskCategory", "mitigationAdvice", "entities"]
};

export const analyzeFinancialText = async (text: string): Promise<AnalysisResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // We use gemini-2.5-flash for speed and efficiency in this SaaS context
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following Chinese financial text as an expert risk control system for a bank. Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are the 'Lingxiu' Financial Risk Analysis Engine. Output strictly in Simplified Chinese (except specific enum values). Your goal is to identify potential financial risks for small and medium banks."
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    return JSON.parse(resultText) as AnalysisResult;

  } catch (error) {
    console.error("Analysis failed", error);
    // Return a fallback mock result if API fails (for demo stability)
    return {
      summary: "系统暂时无法连接至AI引擎 (Demo Mode Fallback)。",
      sentimentScore: -0.5,
      riskLevel: "Medium",
      riskCategory: "系统错误",
      mitigationAdvice: "请检查网络连接或API密钥配置。",
      entities: []
    };
  }
};
