// --- Core Entity: Subject Profile (Not just an event) ---
export interface SubjectProfile {
  profileId: string;
  subjectId: string; // Name of the Company/Person
  subjectType: 'Enterprise' | 'Person';
  
  // Risk Quantification
  riskScore: number; // 0-100 (100 is highest risk)
  riskLevel: 'High' | 'Medium' | 'Low';
  riskTrend: 'Rising' | 'Stable' | 'Declining';
  confidence: number; // 0-1.0 AI Confidence
  
  // Dimensions
  dimensions: {
    creditRisk: number; // 信用风险
    marketRisk: number; // 市场风险
    operationalRisk: number; // 操作风险
    complianceRisk: number; // 合规风险
    brandRisk: number; // 品牌/信誉风险
  };

  // Decision Support
  decisionAdvice: {
    creditGranting: 'Approve' | 'Cautious' | 'Reject'; // 授信建议
    postLoanManagement: 'Normal' | 'Watchlist' | 'EarlyRepayment'; // 贷后管理建议
    complianceReview: boolean; // 是否需要人工介入
  };

  summary: string; // AI Summary of the profile status
  lastUpdated: string;
}

export interface GraphNode {
  id: string;
  group: number; // 1: Subject, 2: Direct Risk, 3: Indirect Risk
  value: number; // Risk Contribution
  label: string;
}

export interface GraphLink {
  source: string;
  target: string;
  value: number; // Transmission Strength
  type: string; // e.g., "Guarantee", "Shareholding"
}

// Renamed from AnalysisResult to reflect it creates/updates a profile
export interface RiskAnalysisResult {
  profile: SubjectProfile;
  activeStrategy: string; // Specific tactical advice
  
  knowledgeGraph?: {
    nodes: GraphNode[];
    links: GraphLink[];
  };
}

// Updated Alert Item to be Subject-Centric
export interface AlertItem {
  id: string;
  timestamp: string;
  subjectName: string; // The entity, not the news title
  triggerEvent: string; // The specific event that caused the alert
  riskLevel: 'High' | 'Medium' | 'Low';
  trendChange: 'Up' | 'Down' | 'Flat'; // e.g., Medium -> High
  status: 'Pending' | 'Resolved';
  suggestion?: string; 
}

export interface ChartDataPoint {
  time: string;
  riskScore: number; // Changed from sentiment counts
}

export interface SystemConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  theme: 'dark' | 'light';
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
  email: string;
  created_at: string;
}

export interface ReportData {
  id: string;
  title: string;
  generatedAt: string;
  content: string;
}

export interface EnterpriseData {
  id: string;
  name: string;
  industry: string;
  riskScore: number;          // 0-100
  riskLevel: 'High' | 'Medium' | 'Low';
  riskTrend: 'Rising' | 'Stable' | 'Declining';
  creditRisk: number;         // 0-100
  marketRisk: number;         // 0-100
  operationalRisk: number;    // 0-100
  complianceRisk: number;     // 0-100
  brandRisk: number;          // 0-100
  employeeCount?: number;
  revenue?: number;
  profit?: number;
  assets?: number;
  liabilities?: number;
  alertCount?: number;
  newsCount?: number;
  lastUpdate?: string;
  source?: string;
  status?: 'active' | 'inactive';
}

export interface DataStats {
  total: number;                              // 企业总数
  highRisk: number;                           // 高风险企业数
  mediumRisk: number;                         // 中风险企业数
  lowRisk: number;                            // 低风险企业数
  avgScore: number;                           // 平均风险分
  industryDistribution: { name: string; value: number }[];  // 行业分布
  riskDistribution: { name: string; value: number }[];      // 风险等级分布
  trendData: { time: string; score: number }[];             // 12 个月趋势
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD', // Now "Subject Risk Overview"
  SYSTEM_FLOW = 'SYSTEM_FLOW',
  DATA_SOURCE = 'DATA_SOURCE',
  ANALYSIS = 'ANALYSIS', // Now "Subject Profiling Engine"
  ALERTS = 'ALERTS',
  SETTINGS = 'SETTINGS',
  ADMIN = 'ADMIN',
  IMPORT_EXPORT = 'IMPORT_EXPORT',
  ECOSYSTEM = 'ECOSYSTEM'
}

export type Theme = 'dark' | 'light';
