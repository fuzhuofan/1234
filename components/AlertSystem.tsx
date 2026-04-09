import React, { useState, useEffect } from 'react';
import { AlertItem, SystemConfig } from '../types';
import { checkRiskAlertsWithAI } from '../services/openClawService';

interface AlertSystemProps {
  config?: SystemConfig;
}

const API_BASE_URL = "http://localhost:3001/api";

const getAuthToken = () => localStorage.getItem("lingxiu_token");

const AlertSystem: React.FC<AlertSystemProps> = ({ config }) => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch alerts from backend
  const fetchAlerts = async () => {
    try {
      setIsLoading(true);
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/alerts/all`, {
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
      }
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Background Monitoring
  useEffect(() => {
    // Fetch initial alerts
    fetchAlerts();

    let interval: any;
    if (isMonitoring && config?.apiKey) {
      const checkAlerts = async () => {
        const newAlert = await checkRiskAlertsWithAI(config);
        if (newAlert) {
          setAlerts(prev => [newAlert, ...prev]);
        }
      };
      
      checkAlerts(); 
      interval = setInterval(checkAlerts, 10000); 
    }
    return () => clearInterval(interval);
  }, [isMonitoring, config?.apiKey, config]);

  const handleDispose = async (id: string) => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/alerts/resolve/${id}`, {
        method: "POST",
        headers: {
          "x-auth-token": token || ""
        }
      });
      
      if (response.ok) {
        const updatedAlert = await response.json();
        setAlerts(prev => prev.map(a => a.id === id ? updatedAlert : a));
      }
    } catch (error) {
      console.error("Failed to resolve alert:", error);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative h-full flex flex-col">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-main flex items-center gap-3">
             信贷与信誉双控风险预警中心
          </h2>
          <p className="text-muted">实时监测信贷风险与信誉风险的等级跃迁 (Level Jumping)</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setIsMonitoring(!isMonitoring)}
             className={`border px-4 py-2 rounded-lg text-sm flex items-center transition-all ${
               isMonitoring
                ? 'bg-primary text-white border-primary shadow-md shadow-primary/30 animate-pulse'
                : 'bg-surface border-border text-body hover:bg-elevated'
             }`}
           >
             {isMonitoring ? <i className="fa-solid fa-circle-notch fa-spin mr-2"></i> : <i className="fa-solid fa-tower-broadcast mr-2"></i>}
             {isMonitoring ? '全网监控中...' : '开启全网监控'}
           </button>
           <button 
             onClick={fetchAlerts}
             className="border px-4 py-2 rounded-lg text-sm flex items-center bg-surface border-border text-body hover:bg-elevated transition-all"
           >
             <i className="fa-solid fa-refresh mr-2"></i>
             刷新
           </button>
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead className="bg-elevated border-b border-border sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">时间</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">风险主体</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">触发事件</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">当前等级</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">趋势变化</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">处置建议</th>
                    <th className="px-6 py-4 text-xs font-semibold text-muted uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-body">
                  {alerts.length > 0 ? (
                    alerts.map((alert) => (
                      <tr key={alert.id} className={`hover:bg-elevated transition-colors ${alert.status === 'Resolved' ? 'opacity-50' : ''}`}>
                        <td className="px-6 py-4 text-xs text-muted font-mono">{alert.timestamp}</td>
                        <td className="px-6 py-4 font-bold text-main">{alert.subjectName}</td>
                        <td className="px-6 py-4 text-sm">{alert.triggerEvent}</td>
                        <td className="px-6 py-4">
                          {alert.riskLevel === 'High' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-danger/20 text-danger border border-danger/20">High</span>
                          ) : alert.riskLevel === 'Medium' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-warning/20 text-warning border border-warning/20">Medium</span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-success/20 text-success border border-success/20">Low</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                           {alert.trendChange === 'Up' && <span className="text-danger font-bold text-xs"><i className="fa-solid fa-arrow-up"></i> 恶化</span>}
                           {alert.trendChange === 'Down' && <span className="text-success font-bold text-xs"><i className="fa-solid fa-arrow-down"></i> 缓解</span>}
                           {alert.trendChange === 'Flat' && <span className="text-muted font-bold text-xs">持平</span>}
                        </td>
                        <td className="px-6 py-4 text-xs text-muted truncate max-w-xs" title={alert.suggestion}>
                           {alert.suggestion}
                        </td>
                        <td className="px-6 py-4">
                          {alert.status !== 'Resolved' && (
                              <button 
                                onClick={() => handleDispose(alert.id)}
                                className="text-primary hover:text-white hover:bg-primary px-3 py-1 rounded transition-colors text-xs font-bold"
                              >
                                处置
                              </button>
                          )}
                          {alert.status === 'Resolved' && <span className="text-success text-xs"><i className="fa-solid fa-check"></i></span>}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-muted">
                        暂无告警数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
        </div>
      </div>
    </div>
  );
};

export default AlertSystem;