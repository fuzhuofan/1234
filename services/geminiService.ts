import { RiskAnalysisResult } from "../types";

// NOTE: This file is a Mock Fallback for the "Analysis Engine".
// Updated to provide a full Subject Risk Profile.

export const analyzeFinancialText = async (text: string): Promise<RiskAnalysisResult> => {
  console.log("Using Mock Fallback Profiler");
  
  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
    profile: {
      profileId: "PRF-MOCK-001",
      subjectId: "模拟地产控股集团",
      subjectType: "Enterprise",
      riskScore: 88,
      riskLevel: "High",
      riskTrend: "Rising",
      confidence: 0.92,
      dimensions: {
        creditRisk: 90,
        marketRisk: 85,
        operationalRisk: 60,
        complianceRisk: 40,
        brandRisk: 95
      },
      decisionAdvice: {
        creditGranting: "Reject",
        postLoanManagement: "EarlyRepayment",
        complianceReview: true
      },
      summary: "【演示数据】该主体近期面临严重的流动性危机，多笔公开债务违约，信用评分急剧下降。建议立即启动资产保全程序。",
      lastUpdated: new Date().toLocaleString()
    },
    activeStrategy: "建议法务部门介入，排查其关联资产，并对现有授信额度进行立即冻结。",
    knowledgeGraph: {
      nodes: [
        { id: "Core", group: 1, value: 10, label: "风险主体" },
        { id: "Sub1", group: 2, value: 8, label: "关联子公司A" },
        { id: "Sub2", group: 2, value: 7, label: "关联子公司B" },
        { id: "Creditor", group: 3, value: 5, label: "最大债权人" }
      ],
      links: [
        { source: "Core", target: "Sub1", value: 5, type: "全资控股" },
        { source: "Core", target: "Sub2", value: 4, type: "交叉担保" },
        { source: "Core", target: "Creditor", value: 3, type: "债务违约" }
      ]
    }
  };
};