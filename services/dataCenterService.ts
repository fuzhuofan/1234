import { EnterpriseData, DataStats } from '../types';

const API_BASE_URL = "http://localhost:3001/api";

const getAuthToken = () => localStorage.getItem("lingxiu_token");

export const dataCenterService = {
  getAllData: async (): Promise<EnterpriseData[]> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/all`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to fetch enterprise data', e);
      return [];
    }
  },

  saveData: async (data: EnterpriseData[]): Promise<void> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token || ""
        },
        body: JSON.stringify({ data })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save data');
      }
    } catch (e) {
      console.error('Failed to save enterprise data', e);
      throw e;
    }
  },

  importData: async (data: EnterpriseData[], merge: boolean = true): Promise<EnterpriseData[]> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/import`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token || ""
        },
        body: JSON.stringify({ data, merge })
      });
      
      if (!response.ok) {
        throw new Error('Failed to import data');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to import enterprise data', e);
      throw e;
    }
  },

  exportData: async (format: 'json' | 'csv'): Promise<string> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/export?format=${format}`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to export data');
      }
      
      return await response.text();
    } catch (e) {
      console.error('Failed to export enterprise data', e);
      return '';
    }
  },

  getStats: async (): Promise<DataStats> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/stats`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to fetch statistics', e);
      return {
        total: 0,
        highRisk: 0,
        mediumRisk: 0,
        lowRisk: 0,
        avgScore: 0,
        industryDistribution: [],
        riskDistribution: [],
        trendData: []
      };
    }
  },

  refreshData: async (): Promise<EnterpriseData[]> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/refresh`, {
        method: "POST",
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to refresh data');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to refresh enterprise data', e);
      return [];
    }
  },

  searchCompany: async (queryStr: string): Promise<EnterpriseData[]> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/search?query=${encodeURIComponent(queryStr)}`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to search companies');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to search companies', e);
      return [];
    }
  },

  getHighRiskCompanies: async (): Promise<EnterpriseData[]> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/high-risk`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch high-risk companies');
      }
      
      return await response.json();
    } catch (e) {
      console.error('Failed to fetch high-risk companies', e);
      return [];
    }
  },

  clearData: async (): Promise<void> => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/data-center/clear`, {
        method: "DELETE",
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to clear data');
      }
    } catch (e) {
      console.error('Failed to clear enterprise data', e);
      throw e;
    }
  }
};
