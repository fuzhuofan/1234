import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line, Legend, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { SystemConfig, Theme, EnterpriseData } from '../types';
import KnowledgeGraph from './KnowledgeGraph';
import { generateDashboardDataWithAI } from '../services/openClawService';
import { dataCenterService } from '../services/dataCenterService';
import { EnterpriseDetailModal } from './EnterpriseDetailModal';
import { DataFilter } from './DataFilter';
import { StressTestModal } from './StressTestModal';
import { RiskCopilot } from './RiskCopilot';

// Default Mock Data for Fallback
const DEFAULT_RISK_SUBJECTS = [
  { id: 'S1', name: '华南某地产集团', score: 92, trend: 'Rising', advice: 'EarlyRepayment', industry: 'Real Estate', riskLevel: 'High' },
  { id: 'S2', name: '科技创新板公司A', score: 45, trend: 'Stable', advice: 'Normal', industry: 'Technology', riskLevel: 'Low' },
  { id: 'S3', name: '某城商行支行', score: 78, trend: 'Rising', advice: 'Watchlist', industry: 'Finance', riskLevel: 'High' },
  { id: 'S4', name: '传统制造业龙头B', score: 30, trend: 'Declining', advice: 'Approve', industry: 'Manufacturing', riskLevel: 'Low' },
  { id: 'S5', name: '新能源汽车新势力', score: 65, trend: 'Stable', advice: 'Cautious', industry: 'Auto', riskLevel: 'Medium' },
];

const DEFAULT_RISK_DISTRIBUTION = [
  { name: '高风险 (High)', value: 15 },
  { name: '重点关注 (Watch)', value: 42 },
  { name: '正常 (Normal)', value: 128 },
];

const DEFAULT_PORTFOLIO_TREND = [
  { time: 'Jan', riskScore: 42 },
  { time: 'Feb', riskScore: 45 },
  { time: 'Mar', riskScore: 43 },
  { time: 'Apr', riskScore: 48 }, // Spikes
  { time: 'May', riskScore: 55 },
  { time: 'Jun', riskScore: 52 },
];

const COLORS = ['#F56565', '#ED8936', '#48BB78'];

// Graph Nodes for Portfolio Risk Overview
const OVERVIEW_NODES = [
  { id: 'Portfolio', group: 1, value: 30, label: '信贷资产组合' },
  { id: 'RealEstate', group: 2, value: 25, label: '房地产板块' },
  { id: 'Tech', group: 2, value: 15, label: '科技板块' },
  { id: 'Retail', group: 2, value: 10, label: '零售信贷' },
  { id: 'CompA', group: 3, value: 10, label: '风险企业A' },
  { id: 'CompB', group: 3, value: 8, label: '风险企业B' },
];

const OVERVIEW_LINKS = [
  { source: 'Portfolio', target: 'RealEstate', value: 8, type: '重仓' },
  { source: 'Portfolio', target: 'Tech', value: 5, type: '配置' },
  { source: 'RealEstate', target: 'CompA', value: 9, type: '违约' },
  { source: 'Tech', target: 'CompB', value: 6, type: '预警' },
];

interface DashboardProps {
  config: SystemConfig;
  theme: Theme;
}

const Dashboard: React.FC<DashboardProps> = ({ config, theme }) => {
  const chartTextColor = theme === 'dark' ? '#A0AEC0' : '#718096';
  
  const [allEnterprises, setAllEnterprises] = useState<EnterpriseData[]>([]);
  const [riskSubjects, setRiskSubjects] = useState<any[]>(DEFAULT_RISK_SUBJECTS);
  const [riskDistribution, setRiskDistribution] = useState<any[]>(DEFAULT_RISK_DISTRIBUTION);
  const [portfolioTrend, setPortfolioTrend] = useState<any[]>(DEFAULT_PORTFOLIO_TREND);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'info', message: string } | null>(null);
  
  const [selectedEnterprise, setSelectedEnterprise] = useState<EnterpriseData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStressTestOpen, setIsStressTestOpen] = useState(false);
  const [filters, setFilters] = useState<any>({
    searchTerm: '',
    industries: [],
    riskLevel: null,
    riskTrend: null,
    scoreRange: [0, 100]
  });

  const loadDashboardData = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    try {
      // 1. Try to get data from Data Center first
      const allData = await dataCenterService.getAllData();
      
      if (allData && allData.length > 0) {
        setAllEnterprises(allData);
        // Use Data Center stats
        const stats = await dataCenterService.getStats();
        const highRisk = await dataCenterService.getHighRiskCompanies();
        
        // Map high risk companies to watchlist format
        const watchlist = highRisk.slice(0, 10).map(item => {
          let advice = 'Normal';
          if (item.riskScore > 80) advice = 'EarlyRepayment';
          else if (item.riskScore > 60) advice = 'Watchlist';
          else if (item.riskScore < 30) advice = 'Approve';

          return {
            id: item.id,
            name: item.name,
            score: item.riskScore,
            trend: item.riskTrend,
            advice: advice,
            industry: item.industry,
            riskLevel: item.riskLevel
          };
        });
        
        setRiskSubjects(watchlist.length > 0 ? watchlist : DEFAULT_RISK_SUBJECTS);
        setRiskDistribution(stats.riskDistribution.length > 0 ? stats.riskDistribution : DEFAULT_RISK_DISTRIBUTION);
        setPortfolioTrend(stats.trendData.length > 0 ? stats.trendData : DEFAULT_PORTFOLIO_TREND);
      } else {
        // 2. Fallback to AI generation if no local data
        if (config.apiKey) {
          const aiData = await generateDashboardDataWithAI(config);
          if (aiData.riskSubjects) setRiskSubjects(aiData.riskSubjects);
          if (aiData.riskDistribution) setRiskDistribution(aiData.riskDistribution);
          if (aiData.portfolioRiskTrend) setPortfolioTrend(aiData.portfolioRiskTrend);
        }
      }
    } catch (e) {
      console.error("Failed to load dashboard data", e);
    } finally {
      setIsLoading(false);
    }
  }, [config]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const showNotification = (type: 'success' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRefreshData = async () => {
    await dataCenterService.refreshData();
    // Clear cache if we had a cache manager
    // cacheManager.clear('dashboard_command_center');
    await loadDashboardData(true);
    showNotification('success', '数据已刷新，已模拟 30% 企业的风险变化');
  };

  const handleExportCSV = () => {
    const headers = ['ID', '企业名称', '行业', '风险分数', '风险等级', '风险趋势'];
    const csvContent = [
      headers.join(','),
      ...filteredSubjects.map(s => `${s.id},${s.name},${s.industry},${s.score},${s.riskLevel},${s.trend}`)
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', '企业风险名单.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('success', '已导出 CSV 文件');
  };

  const handleRowClick = (subject: any) => {
    const enterprise = allEnterprises.find(e => e.id === subject.id);
    if (enterprise) {
      setSelectedEnterprise(enterprise);
      setIsModalOpen(true);
    } else {
      // Fallback for mock data
      setSelectedEnterprise({
        id: subject.id,
        name: subject.name,
        industry: subject.industry,
        riskScore: subject.score,
        riskLevel: subject.riskLevel,
        riskTrend: subject.trend,
        creditRisk: subject.score,
        marketRisk: subject.score - 10,
        operationalRisk: subject.score - 5,
        complianceRisk: subject.score - 15,
        lastUpdate: new Date().toISOString().slice(0, 10),
        status: 'active'
      });
      setIsModalOpen(true);
    }
  };

  const availableIndustries = useMemo(() => {
    const industries = new Set(allEnterprises.map(e => e.industry));
    return Array.from(industries).filter(Boolean);
  }, [allEnterprises]);

  const filteredSubjects = useMemo(() => {
    if (!allEnterprises.length) return riskSubjects; // Fallback to mock if no real data

    let filtered = allEnterprises;

    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(term) || 
        e.industry.toLowerCase().includes(term)
      );
    }

    if (filters.industries && filters.industries.length > 0) {
      filtered = filtered.filter(e => filters.industries.includes(e.industry));
    }

    if (filters.riskLevel) {
      filtered = filtered.filter(e => e.riskLevel === filters.riskLevel);
    }

    if (filters.riskTrend) {
      filtered = filtered.filter(e => e.riskTrend === filters.riskTrend);
    }

    if (filters.scoreRange) {
      filtered = filtered.filter(e => e.riskScore >= filters.scoreRange[0] && e.riskScore <= filters.scoreRange[1]);
    }

    // Sort by risk score descending
    filtered.sort((a, b) => b.riskScore - a.riskScore);

    // Map to the format expected by the table
    return filtered.map(item => {
      let advice = 'Normal';
      if (item.riskScore > 80) advice = 'EarlyRepayment';
      else if (item.riskScore > 60) advice = 'Watchlist';
      else if (item.riskScore < 30) advice = 'Approve';

      return {
        id: item.id,
        name: item.name,
        score: item.riskScore,
        trend: item.riskTrend,
        advice: advice,
        industry: item.industry,
        riskLevel: item.riskLevel
      };
    });
  }, [allEnterprises, riskSubjects, filters]);

  return (
    <div className="h-full w-full bg-base overflow-hidden flex flex-col p-2 animate-fade-in relative">
      {isLoading && (
         <div className="absolute top-4 right-4 z-50 bg-primary text-white text-xs px-3 py-1 rounded-full shadow-lg flex items-center gap-2 animate-pulse">
            <i className="fa-solid fa-sync fa-spin"></i> AI 正在刷新全量风险画像...
         </div>
      )}
      
      {notification && (
        <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-slide-up ${
          notification.type === 'success' ? 'bg-success text-white' : 'bg-primary text-white'
        }`}>
          <i className={`fa-solid ${notification.type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}`}></i>
          <span className="text-sm font-bold">{notification.message}</span>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-12 gap-4 h-full">
        
        {/* === Left Column: Subject List (40%) === */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 h-full min-h-0">
          
          <DataFilter 
            industries={availableIndustries} 
            onFilterChange={setFilters} 
          />

          <div className="flex-1 bg-surface border border-border rounded-xl p-4 flex flex-col min-h-0 shadow-lg">
            <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
               <h3 className="text-main font-bold flex items-center gap-2">
                 <i className="fa-solid fa-list-ul text-primary"></i> 重点观察名单 (Key Watchlist)
               </h3>
               <div className="flex items-center gap-2">
                 <button 
                   onClick={() => setIsStressTestOpen(true)}
                   className="text-xs bg-warning/10 hover:bg-warning/20 text-warning border border-warning/20 px-2 py-1 rounded transition-colors flex items-center gap-1"
                 >
                   <i className="fa-solid fa-bolt"></i>
                   压力测试
                 </button>
                 <button 
                   onClick={handleExportCSV}
                   className="text-xs bg-success/10 hover:bg-success/20 text-success border border-success/20 px-2 py-1 rounded transition-colors flex items-center gap-1"
                 >
                   <i className="fa-solid fa-download"></i>
                   导出
                 </button>
                 <button 
                   onClick={handleRefreshData}
                   disabled={isLoading}
                   className="text-xs bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-2 py-1 rounded transition-colors flex items-center gap-1 disabled:opacity-50"
                 >
                   <i className={`fa-solid fa-sync ${isLoading ? 'animate-spin' : ''}`}></i>
                   模拟变化
                 </button>
               </div>
            </div>
            
            <div className="flex-1 overflow-auto">
               <table className="w-full text-left text-sm">
                  <thead className="bg-elevated text-muted sticky top-0">
                     <tr>
                        <th className="p-3">主体名称</th>
                        <th className="p-3">综合风险分</th>
                        <th className="p-3">趋势</th>
                        <th className="p-3">决策建议</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                     {filteredSubjects.map((subject, i) => (
                        <tr key={i} onClick={() => handleRowClick(subject)} className="hover:bg-elevated transition-colors group cursor-pointer">
                           <td className="p-3">
                              <div className="font-bold text-main">{subject.name}</div>
                              <div className="text-[10px] text-muted">{subject.industry}</div>
                           </td>
                           <td className="p-3">
                              <div className="flex items-center gap-2">
                                 <span className={`font-mono font-bold text-lg ${
                                    subject.score > 80 ? 'text-danger' : subject.score > 50 ? 'text-warning' : 'text-success'
                                 }`}>{subject.score}</span>
                              </div>
                           </td>
                           <td className="p-3">
                              {subject.trend === 'Rising' && <span className="text-danger flex items-center gap-1"><i className="fa-solid fa-arrow-trend-up"></i> 上升</span>}
                              {subject.trend === 'Stable' && <span className="text-warning flex items-center gap-1"><i className="fa-solid fa-minus"></i> 平稳</span>}
                              {subject.trend === 'Declining' && <span className="text-success flex items-center gap-1"><i className="fa-solid fa-arrow-trend-down"></i> 下降</span>}
                           </td>
                           <td className="p-3">
                              <span className={`px-2 py-1 rounded text-xs font-bold border ${
                                 subject.advice === 'EarlyRepayment' ? 'bg-danger/10 text-danger border-danger/20' :
                                 subject.advice === 'Watchlist' ? 'bg-warning/10 text-warning border-warning/20' :
                                 'bg-success/10 text-success border-success/20'
                              }`}>
                                 {subject.advice === 'EarlyRepayment' ? '拒绝准入/提前收回' :
                                  subject.advice === 'Watchlist' ? '列入重点观察名单' :
                                  '建议通过'}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
          </div>
        </div>

        {/* === Right Column: Analytics & Graph (60%) === */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-4 h-full min-h-0">
           
           {/* Top Row: Stats Charts */}
           <div className="flex-1 grid grid-cols-2 gap-4 min-h-0">
              {/* Risk Distribution Pie */}
              <div className="bg-surface border border-border rounded-xl p-4 shadow-lg flex flex-col">
                 <h3 className="text-sm font-bold text-muted mb-2">组合风险分布 (Portfolio Distribution)</h3>
                 <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                       <PieChart>
                          <Pie
                             data={riskDistribution}
                             innerRadius={50}
                             outerRadius={80}
                             paddingAngle={5}
                             dataKey="value"
                          >
                             {riskDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                             ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36}/>
                       </PieChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Portfolio Trend Line */}
              <div className="bg-surface border border-border rounded-xl p-4 shadow-lg flex flex-col">
                 <h3 className="text-sm font-bold text-muted mb-2">加权风险指数趋势 (Risk Index Trend)</h3>
                 <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={portfolioTrend}>
                          <defs>
                             <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#F56565" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#F56565" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2C3A4B"/>
                          <XAxis dataKey="time" stroke={chartTextColor} fontSize={10} tickLine={false}/>
                          <YAxis stroke={chartTextColor} fontSize={10} tickLine={false}/>
                          <Tooltip contentStyle={{backgroundColor: '#1E2A3A', borderColor: '#4A5568'}}/>
                          <Area type="monotone" dataKey="riskScore" stroke="#F56565" fillOpacity={1} fill="url(#colorRisk)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>

           {/* Bottom: Knowledge Graph (Risk Contagion) */}
           <div className="flex-[1.5] bg-surface border border-border rounded-xl p-1 flex flex-col relative overflow-hidden shadow-2xl">
              <div className="absolute top-4 left-4 z-10 bg-surface/80 backdrop-blur px-4 py-2 rounded border border-border">
                 <h2 className="text-lg font-bold text-main">风险传导全景图</h2>
                 <p className="text-xs text-muted">Risk Contagion & Association Map</p>
              </div>
              <div className="w-full h-full bg-base rounded-lg overflow-hidden">
                 <KnowledgeGraph nodes={OVERVIEW_NODES} links={OVERVIEW_LINKS} theme={theme} />
              </div>
           </div>

        </div>
      </div>

      <EnterpriseDetailModal 
        enterprise={selectedEnterprise} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
      <StressTestModal
        enterprises={allEnterprises}
        isOpen={isStressTestOpen}
        onClose={() => setIsStressTestOpen(false)}
      />
      <RiskCopilot enterprises={allEnterprises} />
    </div>
  );
};

export default Dashboard;