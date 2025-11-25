export interface FinancialEntity {
  name: string;
  type: 'Company' | 'Person' | 'Product' | 'Regulatory';
  sentiment: number; // -1 to 1
}

export interface AnalysisResult {
  summary: string;
  sentimentScore: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  entities: FinancialEntity[];
  riskCategory: string; // e.g., 'Market', 'Policy', 'Reputation'
  mitigationAdvice: string;
}

export interface AlertItem {
  id: string;
  timestamp: string;
  title: string;
  source: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  blockchainHash: string; // Simulated immutable log
  status: 'Pending' | 'Resolved';
}

export interface ChartDataPoint {
  time: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface SystemConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
  email: string;
  created_at: string;
}

export enum AppView {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  DATA_SOURCE = 'DATA_SOURCE',
  ANALYSIS = 'ANALYSIS',
  ALERTS = 'ALERTS',
  SETTINGS = 'SETTINGS',
  ADMIN = 'ADMIN'
}