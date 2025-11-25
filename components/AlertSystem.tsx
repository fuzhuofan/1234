import React, { useState, useEffect } from 'react';
import { AlertItem, SystemConfig } from '../types';
import { checkRiskAlertsWithAI } from '../services/siliconFlowService';

interface AlertSystemProps {
  config?: SystemConfig;
}

const AlertSystem: React.FC<AlertSystemProps> = ({ config }) => {
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'ALT-20231027-001',
      timestamp: '2023-10-27 14:32:05',
      title: '江南城商行大额股权被司法冻结',
      source: '司法拍卖网',
      riskLevel: 'High',
      blockchainHash: '0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
      status: 'Pending'
    },
    {
      id: 'ALT-20231027-002',
      timestamp: '2023-10-27 13:15:22',
      title: '华盛科技（002XXX）私募债违约风险上升预警',
      source: '内部模型预测',
      riskLevel: 'Medium',
      blockchainHash: '0x3a1f8b657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d1123',
      status: 'Pending'
    },
    {
      id: 'ALT-20231027-003',
      timestamp: '2023-10-27 11:45:10',
      title: '微博热搜：长河农商行理财产品兑付困难传闻',
      source: '微博',
      riskLevel: 'High',
      blockchainHash: '0x9c2d4b1fa3d677284addd200126d90697f83b1657ff1fc53b92dc18148a1d65d',
      status: 'Resolved'
    },
    {
      id: 'ALT-20231027-004',
      timestamp: '2023-10-27 10:20:00',
      title: '监管处罚：滨海银行因违规发放房地产贷款被罚款200万',
      source: '银保监会官网',
      riskLevel: 'High',
      blockchainHash: '0xe4d2b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d8888',
      status: 'Pending'
    }
  ]);

  const [showSettings, setShowSettings] = useState(false);
  const [threshold, setThreshold] = useState(-0.5);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Background Monitoring for new Alerts via API
  useEffect(() => {
    let interval: any;
    if (isMonitoring && config?.apiKey) {
      const checkAlerts = async () => {
        const newAlert = await checkRiskAlertsWithAI(config);
        if (newAlert) {
          setAlerts(prev => [newAlert, ...prev]);
        }
      };
      
      checkAlerts();
      interval = setInterval(checkAlerts, 10000); // Check every 10s
    }
    return () => clearInterval(interval);
  }, [isMonitoring, config?.apiKey, config]);

  const simulateTestAlert = async () => {
     // Manual Trigger Logic
     if (config?.apiKey) {
        // Force an API check immediately
        const newAlert = await checkRiskAlertsWithAI(config);
        if (newAlert) {
             setAlerts(prev => [newAlert, ...prev]);
             alert("AI 检测到新风险！");
        } else {
             alert("当前市场平稳，AI 未检测到显著风险。");
        }
     } else {
        alert("请先配置 API Key 以使用智能预警功能。");
     }
  };

  return (
    <div className="space-y-6 animate-fade-in relative h-full flex flex-col">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">实时预警系统</h2>
          <p className="text-slate-500">基于区块链技术的不可篡改审计日志</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setShowSettings(!showSettings)}
             className="bg-white border border-gray-200 text-slate-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 flex items-center"
           >
             <i className="fa-solid fa-sliders mr-2"></i> 预警设置
           </button>
           
           <button 
             onClick={() => setIsMonitoring(!isMonitoring)}
             className={`border px-4 py-2 rounded-lg text-sm flex items-center transition-all ${
               isMonitoring
                ? 'bg-red-500 text-white border-red-600 shadow-md shadow-red-500/30'
                : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-50'
             }`}
           >
             {isMonitoring ? <i className="fa-solid fa-circle-notch fa-spin mr-2"></i> : <i className="fa-solid fa-tower-broadcast mr-2"></i>}
             {isMonitoring ? '实时监控中...' : '开启实时监控'}
           </button>
           
           <button 
             onClick={simulateTestAlert}
             className="bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 rounded-lg text-sm hover:bg-blue-100 transition-colors"
           >
             <i className="fa-solid fa-vial mr-2"></i> 立即检测
           </button>
        </div>
      </div>

      {showSettings && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 animate-slide-up mb-6">
           <h3 className="font-bold text-slate-800 mb-4">预警阈值配置</h3>
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">情感负面阈值 ({threshold})</label>
               <input 
                 type="range" 
                 min="-1" 
                 max="0" 
                 step="0.1" 
                 value={threshold}
                 onChange={(e) => setThreshold(parseFloat(e.target.value))}
                 className="w-full accent-blue-600" 
               />
               <p className="text-xs text-gray-500 mt-1">当情感得分低于此值时触发警报。</p>
             </div>
             <div className="flex gap-4">
               <label className="flex items-center gap-2 text-sm text-slate-700">
                 <input type="checkbox" defaultChecked className="rounded accent-blue-600"/> 短信通知
               </label>
               <label className="flex items-center gap-2 text-sm text-slate-700">
                 <input type="checkbox" defaultChecked className="rounded accent-blue-600"/> 邮件通知
               </label>
             </div>
           </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">预警ID / 时间</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">风险事件</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">来源</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">等级</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">区块链存证 Hash</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700">{alert.id}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{alert.timestamp}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-800">{alert.title}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {alert.source}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {alert.riskLevel === 'High' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          高风险
                        </span>
                      ) : alert.riskLevel === 'Medium' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          中风险
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          低风险
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 group cursor-pointer">
                        <i className="fa-solid fa-link text-gray-300 group-hover:text-blue-500"></i>
                        <code className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-100 group-hover:border-blue-200 group-hover:text-blue-600 transition-colors">
                          {alert.blockchainHash.substring(0, 16)}...
                        </code>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">处置</button>
                      <button className="text-gray-400 hover:text-gray-600 text-sm">忽略</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
        
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center shrink-0">
            <span className="text-xs text-gray-500">显示 {alerts.length} 条记录</span>
            <div className="flex gap-1">
                <button className="px-3 py-1 text-xs border rounded bg-white text-gray-600 hover:bg-gray-50">上一页</button>
                <button className="px-3 py-1 text-xs border rounded bg-blue-600 text-white border-blue-600">1</button>
                <button className="px-3 py-1 text-xs border rounded bg-white text-gray-600 hover:bg-gray-50">下一页</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AlertSystem;