import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ChartDataPoint, SystemConfig } from '../types';
import { generateDashboardDataWithAI } from '../services/siliconFlowService';

// Mock Data Generators for fallback (Demo Mode)
const generateData = (range: '24h' | '7d' | '30d'): ChartDataPoint[] => {
  if (range === '24h') {
    return [
      { time: '09:00', positive: 412.35, negative: 120.12, neutral: 240.45 },
      { time: '10:00', positive: 380.67, negative: 155.89, neutral: 221.34 },
      { time: '11:00', positive: 210.55, negative: 580.23, neutral: 229.12 },
      { time: '12:00', positive: 278.91, negative: 390.45, neutral: 200.67 },
      { time: '13:00', positive: 189.34, negative: 480.78, neutral: 218.23 },
      { time: '14:00', positive: 239.12, negative: 380.56, neutral: 250.89 },
      { time: '15:00', positive: 349.67, negative: 430.23, neutral: 210.45 },
      { time: '16:00', positive: 450.88, negative: 210.34, neutral: 230.12 },
    ];
  } else if (range === '7d') {
    return [
      { time: '10-21', positive: 3200.45, negative: 1450.23, neutral: 2100.67 },
      { time: '10-22', positive: 3400.12, negative: 1890.56, neutral: 2250.34 },
      { time: '10-23', positive: 2800.89, negative: 4120.78, neutral: 2050.12 },
      { time: '10-24', positive: 3100.56, negative: 2890.34, neutral: 2300.45 },
      { time: '10-25', positive: 3900.23, negative: 1560.89, neutral: 2600.78 },
      { time: '10-26', positive: 4200.67, negative: 1230.45, neutral: 2800.23 },
      { time: '10-27', positive: 4500.34, negative: 1120.12, neutral: 2950.56 },
    ];
  } else {
    // 30 Days (Sampled)
    return [
      { time: 'W1', positive: 15400.23, negative: 8900.56, neutral: 12000.89 },
      { time: 'W2', positive: 18200.67, negative: 15600.34, neutral: 11500.12 },
      { time: 'W3', positive: 14500.45, negative: 19800.78, neutral: 10200.23 },
      { time: 'W4', positive: 21000.89, negative: 9400.12, neutral: 14500.56 },
    ];
  }
};

const initialRiskSourceData = [
  { name: '市场风险', value: 418.21 },
  { name: '信用风险', value: 315.67 },
  { name: '声誉风险', value: 293.89 },
  { name: '法律合规', value: 198.45 },
];

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981'];

interface DashboardProps {
  config: SystemConfig;
}

const Dashboard: React.FC<DashboardProps> = ({ config }) => {
  const [showSubsidyCalc, setShowSubsidyCalc] = useState(false);
  const [assetSize, setAssetSize] = useState(500); // 亿
  const [subsidyAmount, setSubsidyAmount] = useState(0);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [chartData, setChartData] = useState<ChartDataPoint[]>(generateData('24h'));
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real-time Metrics State
  const [metrics, setMetrics] = useState({
    newsCount: 12482.45,
    newsGrowth: 12.48,
    alertCount: 89,
    alertGrowth: 5.2,
    responseTime: 4.18,
    riskData: initialRiskSourceData
  });

  // Calculate total risk events dynamically
  const totalRiskEvents = useMemo(() => {
    return metrics.riskData.reduce((acc, curr) => acc + curr.value, 0);
  }, [metrics.riskData]);

  // Handle switching time range (Local switch unless AI refreshes)
  useEffect(() => {
    if (!isRefreshing && !config.apiKey) {
      setChartData(generateData(timeRange));
    }
  }, [timeRange]);

  // Dynamic Subsidy Calculation
  useEffect(() => {
    let calculated = 200000 + (assetSize * 150);
    if (calculated > 500000) calculated = 500000; // Cap
    setSubsidyAmount(calculated);
  }, [assetSize]);

  // Auto-load data on mount if API key exists
  useEffect(() => {
    if (config.apiKey) {
      handleRefresh();
    }
  }, [config.apiKey]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    
    if (config.apiKey) {
      try {
        console.log("Fetching real-time dashboard data via AI...");
        const aiData = await generateDashboardDataWithAI(config);
        
        setMetrics(prev => ({
          ...prev,
          newsCount: aiData.newsCount,
          newsGrowth: aiData.newsGrowth,
          alertCount: aiData.alertCount,
          alertGrowth: aiData.alertGrowth,
          riskData: aiData.riskData,
          responseTime: +(prev.responseTime + (Math.random() - 0.5)).toFixed(2)
        }));

        if (aiData.chartData && aiData.chartData.length > 0) {
            setChartData(aiData.chartData);
        }
      } catch (error) {
        console.error("AI Refresh failed, using fallback", error);
        simulateRandomUpdate();
      }
    } else {
      simulateRandomUpdate();
    }
    
    setIsRefreshing(false);
  };

  const simulateRandomUpdate = () => {
      setTimeout(() => {
        setMetrics(prev => {
           const newsDelta = (Math.random() * 10) + 5;
           const nextRiskData = prev.riskData.map(item => ({
              ...item,
              value: +(item.value + (Math.random() - 0.5) * 10).toFixed(2)
           }));
           return {
             ...prev,
             newsCount: +(prev.newsCount + newsDelta).toFixed(2),
             riskData: nextRiskData,
             responseTime: +(4.0 + Math.random()).toFixed(2)
           };
        });

        const newData = generateData(timeRange).map(d => ({
          ...d,
          positive: d.positive + (Math.random() - 0.5) * 50,
          negative: d.negative + (Math.random() - 0.5) * 50,
          neutral: d.neutral + (Math.random() - 0.5) * 50,
        }));
        setChartData(newData);
      }, 800);
  };

  return (
    <div className="space-y-6 animate-fade-in relative h-full flex flex-col overflow-y-auto pb-4">
      {/* Policy Subsidy Calculator Modal */}
      {showSubsidyCalc && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in p-4">
           <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl transform scale-100 animate-slide-up border border-gray-200">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                      <i className="fa-solid fa-calculator text-lg"></i>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">数字化转型补贴计算器</h3>
                      <p className="text-xs text-gray-500">基于《中小银行数字化转型试点方案》</p>
                    </div>
                 </div>
                 <button onClick={() => setShowSubsidyCalc(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                   <i className="fa-solid fa-times text-xl"></i>
                 </button>
              </div>
              
              <div className="space-y-6">
                 <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-2">
                      输入银行资产规模 (亿元)
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={assetSize} 
                        onChange={(e) => setAssetSize(Number(e.target.value))}
                        className="w-full border border-gray-300 p-3 pl-4 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono text-lg" 
                      />
                      <span className="absolute right-4 top-3.5 text-gray-400 text-sm">亿元</span>
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-gray-500">
                      <span>min: 100亿</span>
                      <span>max: 10000亿</span>
                    </div>
                 </div>

                 <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
                    <p className="text-sm text-blue-600 font-medium mb-1 flex items-center gap-2">
                      <i className="fa-solid fa-gift"></i> 预计可获专项补贴
                    </p>
                    <div className="flex items-baseline gap-2">
                       <span className="text-3xl font-bold text-blue-800">¥ {subsidyAmount.toLocaleString()}</span>
                       <span className="text-sm text-blue-600/80">/ 年</span>
                    </div>
                    <p className="text-xs text-blue-400 mt-2 flex items-center">
                       <i className="fa-solid fa-check-circle mr-1"></i> 包含软件采购补贴 (49.8%)
                    </p>
                 </div>

                 <button 
                   onClick={() => setShowSubsidyCalc(false)}
                   className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                 >
                   立即申请试用名额
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 shrink-0">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-sm text-gray-500 mb-1">今日处理资讯</p>
            <h3 className="text-2xl font-bold text-slate-800">{metrics.newsCount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="text-xs text-green-500 flex items-center mt-1 font-medium">
              <i className="fa-solid fa-arrow-up mr-1"></i> +{metrics.newsGrowth}%
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
            <i className="fa-solid fa-database text-xl"></i>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-sm text-gray-500 mb-1">风险预警数</p>
            <h3 className="text-2xl font-bold text-red-600">{metrics.alertCount}</h3>
            <p className="text-xs text-red-500 flex items-center mt-1 font-medium">
              <i className="fa-solid fa-arrow-up mr-1"></i> +{metrics.alertGrowth}%
            </p>
          </div>
          <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-red-600">
            <i className="fa-solid fa-triangle-exclamation text-xl"></i>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <p className="text-sm text-gray-500 mb-1">平均响应时间</p>
            <h3 className="text-2xl font-bold text-slate-800">{metrics.responseTime.toFixed(2)} min</h3>
            <p className="text-xs text-green-500 flex items-center mt-1 font-medium">
              <i className="fa-solid fa-check mr-1"></i> 优于目标 (5.0)
            </p>
          </div>
          <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
            <i className="fa-solid fa-stopwatch text-xl"></i>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer hover:bg-amber-50 hover:border-amber-200 transition-all ring-0 focus:ring-2 focus:ring-amber-200" onClick={() => setShowSubsidyCalc(true)}>
          <div>
            <p className="text-sm text-gray-500 mb-1">政策补贴预估</p>
            <h3 className="text-2xl font-bold text-amber-500">49.8%</h3>
            <p className="text-xs text-amber-600 mt-1 underline font-medium">点击计算额度</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
            <i className="fa-solid fa-calculator text-xl"></i>
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              全网舆情热度趋势
              {isRefreshing && <i className="fa-solid fa-circle-notch fa-spin text-gray-400 text-xs"></i>}
            </h3>
            <div className="flex gap-2">
               <button 
                 onClick={handleRefresh}
                 className={`text-xs px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${
                   config.apiKey 
                    ? 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                 }`}
               >
                 <i className={`fa-solid fa-rotate-right ${isRefreshing ? 'fa-spin' : ''}`}></i> 
                 {config.apiKey ? 'AI 智能刷新' : '模拟刷新'}
               </button>
               <select 
                 value={timeRange}
                 onChange={(e) => setTimeRange(e.target.value as any)}
                 className="text-sm border border-gray-200 rounded-lg p-1.5 px-3 bg-white outline-none text-slate-700 hover:border-blue-300 focus:border-blue-500 transition-colors cursor-pointer"
               >
                <option value="24h">最近24小时</option>
                <option value="7d">最近7天</option>
                <option value="30d">最近30天</option>
               </select>
            </div>
          </div>
          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNeg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => val.toFixed(0)} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 500 }}
                  formatter={(value: number) => [value.toFixed(2), '热度指数']}
                  labelStyle={{ color: '#64748b', marginBottom: '0.5rem' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-slate-600 font-medium ml-1">{value}</span>}
                />
                <Area 
                  type="monotone" 
                  dataKey="negative" 
                  name="负面舆情 (Negative)" 
                  stroke="#ef4444" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorNeg)" 
                  animationDuration={1500}
                />
                <Area 
                  type="monotone" 
                  dataKey="positive" 
                  name="正面舆情 (Positive)" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPos)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="font-bold text-lg text-slate-800 mb-6">风险源分布</h3>
          <div className="flex-1 w-full relative min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {metrics.riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   formatter={(value: number) => [value.toFixed(2), '风险指数']}
                   contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend 
                   verticalAlign="bottom" 
                   height={36} 
                   iconType="circle"
                   wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
              <span className="text-3xl font-bold text-slate-800">{totalRiskEvents.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              <span className="text-xs text-gray-500">总风险事件</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Social Impact / Policy Banner */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white flex flex-col md:flex-row items-center justify-between shadow-lg relative overflow-hidden shrink-0 mt-auto">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10">
           <div className="flex items-center gap-2 mb-2">
             <span className="bg-blue-600 text-xs px-2 py-0.5 rounded text-white font-bold">社会价值 Social Impact</span>
             <h4 className="font-bold">助力中小银行数字化转型</h4>
           </div>
           <p className="text-sm text-slate-300 max-w-2xl">
             通过灵嗅系统，风险识别时间从 <span className="text-red-400 font-bold line-through">72小时</span> 缩短至 <span className="text-green-400 font-bold">&lt;6小时</span>。符合《金融强国建设纲要》政策导向。
           </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-6 relative z-10">
           <div className="text-center px-4 border-r border-slate-600">
             <div className="text-2xl font-bold text-blue-400">87.6%</div>
             <div className="text-xs text-slate-400">成本降低</div>
           </div>
           <div className="text-center px-4">
             <div className="text-2xl font-bold text-green-400">99.9%</div>
             <div className="text-xs text-slate-400">数据合规</div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;