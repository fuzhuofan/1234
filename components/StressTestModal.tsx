import React, { useState, useMemo } from 'react';
import { EnterpriseData } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface StressTestModalProps {
  enterprises: EnterpriseData[];
  isOpen: boolean;
  onClose: () => void;
}

const SCENARIOS = [
  {
    id: 'real_estate_downturn',
    name: '房地产深度下行',
    description: '模拟房地产市场持续低迷，销售回款受阻，引发供应链违约。',
    impact: (e: EnterpriseData) => e.industry === '房地产' ? 25 : e.industry === '建筑' || e.industry === '建材' ? 15 : e.industry === '金融' ? 10 : 2
  },
  {
    id: 'tech_sanctions',
    name: '核心技术出口管制',
    description: '模拟外部技术封锁，导致科技企业供应链断裂及订单违约。',
    impact: (e: EnterpriseData) => e.industry === '科技' || e.industry === '硬件' || e.industry === '半导体' ? 30 : e.industry === '制造业' ? 10 : 1
  },
  {
    id: 'liquidity_crisis',
    name: '宏观流动性收紧',
    description: '模拟央行大幅加息或缩表，全行业融资成本上升，现金流承压。',
    impact: (e: EnterpriseData) => e.industry === '金融' ? 20 : e.industry === '房地产' ? 18 : 12
  },
  {
    id: 'energy_price_surge',
    name: '能源价格暴涨',
    description: '模拟全球能源危机，导致生产成本急剧上升，利润空间被严重压缩。',
    impact: (e: EnterpriseData) => e.industry === '制造业' || e.industry === '化工' || e.industry === '交通运输' ? 22 : e.industry === '能源' ? -10 : 5
  },
  {
    id: 'cyber_security_breach',
    name: '大规模网络安全事件',
    description: '模拟核心数据泄露或系统瘫痪，引发严重的合规风险和声誉受损。',
    impact: (e: EnterpriseData) => e.industry === '互联网' || e.industry === '金融' || e.industry === '科技' ? 28 : e.industry === '医疗' ? 20 : 3
  }
];

export const StressTestModal: React.FC<StressTestModalProps> = ({ enterprises, isOpen, onClose }) => {
  const [selectedScenario, setSelectedScenario] = useState<string>(SCENARIOS[0].id);
  const [isSimulating, setIsSimulating] = useState(false);
  const [hasSimulated, setHasSimulated] = useState(false);

  const scenario = SCENARIOS.find(s => s.id === selectedScenario) || SCENARIOS[0];

  const chartData = useMemo(() => {
    if (!enterprises.length) return [];

    // Group by industry
    const industryMap = new Map<string, { count: number, totalScore: number, totalStressed: number }>();

    enterprises.forEach(e => {
      const ind = e.industry || '其他';
      if (!industryMap.has(ind)) {
        industryMap.set(ind, { count: 0, totalScore: 0, totalStressed: 0 });
      }
      const stat = industryMap.get(ind)!;
      stat.count += 1;
      stat.totalScore += e.riskScore;
      
      const stressIncrease = scenario.impact(e);
      stat.totalStressed += Math.min(100, e.riskScore + stressIncrease);
    });

    return Array.from(industryMap.entries())
      .map(([industry, stat]) => ({
        industry,
        '当前风险': Math.round(stat.totalScore / stat.count),
        '压力测试后': Math.round(stat.totalStressed / stat.count)
      }))
      .sort((a, b) => b['压力测试后'] - a['压力测试后'])
      .slice(0, 8); // Top 8 affected industries
  }, [enterprises, scenario]);

  const handleSimulate = () => {
    setIsSimulating(true);
    setHasSimulated(false);
    setTimeout(() => {
      setIsSimulating(false);
      setHasSimulated(true);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-base w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-border">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface">
          <h2 className="text-xl font-bold text-main flex items-center gap-2">
            <i className="fa-solid fa-bolt text-warning"></i>
            宏观压力测试 (Macro Stress Testing)
          </h2>
          <button onClick={onClose} className="text-muted hover:text-main transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-6">
          
          {/* Left: Scenarios */}
          <div className="w-full md:w-1/3 space-y-4">
            <h3 className="text-sm font-bold text-muted mb-2">选择压力情景</h3>
            <div className="space-y-3">
              {SCENARIOS.map(s => (
                <div 
                  key={s.id}
                  onClick={() => { setSelectedScenario(s.id); setHasSimulated(false); }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedScenario === s.id 
                      ? 'bg-primary/10 border-primary text-primary' 
                      : 'bg-surface border-border hover:border-primary/50 text-main'
                  }`}
                >
                  <div className="font-bold mb-1">{s.name}</div>
                  <div className="text-xs opacity-80 leading-relaxed">{s.description}</div>
                </div>
              ))}
            </div>

            <button 
              onClick={handleSimulate}
              disabled={isSimulating}
              className="w-full mt-6 bg-warning hover:bg-warning-hover text-white py-3 rounded-xl font-bold transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSimulating ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-play"></i>}
              {isSimulating ? '正在推演传导路径...' : '运行压力测试'}
            </button>
          </div>

          {/* Right: Results */}
          <div className="w-full md:w-2/3 bg-surface border border-border rounded-xl p-4 flex flex-col">
            <h3 className="text-sm font-bold text-muted mb-4">行业风险敞口变化 (Top 8)</h3>
            
            {!hasSimulated && !isSimulating && (
              <div className="flex-1 flex flex-col items-center justify-center text-muted opacity-50">
                <i className="fa-solid fa-chart-simple text-4xl mb-3"></i>
                <p>点击“运行压力测试”查看结果</p>
              </div>
            )}

            {isSimulating && (
              <div className="flex-1 flex flex-col items-center justify-center text-primary">
                <i className="fa-solid fa-network-wired text-4xl mb-3 animate-pulse"></i>
                <p className="animate-pulse">正在计算行业间风险传染矩阵...</p>
              </div>
            )}

            {hasSimulated && (
              <div className="flex-1 min-h-[300px] animate-fade-in">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2C3A4B" vertical={false} />
                    <XAxis dataKey="industry" stroke="#A0AEC0" fontSize={12} tickLine={false} />
                    <YAxis stroke="#A0AEC0" fontSize={12} tickLine={false} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1E2A3A', borderColor: '#4A5568', color: '#fff', borderRadius: '8px' }}
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Bar dataKey="当前风险" fill="#4A5568" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="压力测试后" fill="#F56565" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
