import React, { useState } from 'react';

interface DataFilterProps {
  industries: string[];
  onFilterChange: (filters: any) => void;
}

export const DataFilter: React.FC<DataFilterProps> = ({ industries, onFilterChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [riskLevel, setRiskLevel] = useState<string>('All');
  const [riskTrend, setRiskTrend] = useState<string>('All');
  const [scoreRange, setScoreRange] = useState<[number, number]>([0, 100]);

  const handleApply = () => {
    onFilterChange({
      searchTerm,
      industries: selectedIndustries,
      riskLevel: riskLevel === 'All' ? null : riskLevel,
      riskTrend: riskTrend === 'All' ? null : riskTrend,
      scoreRange
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedIndustries([]);
    setRiskLevel('All');
    setRiskTrend('All');
    setScoreRange([0, 100]);
    onFilterChange({
      searchTerm: '',
      industries: [],
      riskLevel: null,
      riskTrend: null,
      scoreRange: [0, 100]
    });
  };

  const toggleIndustry = (ind: string) => {
    setSelectedIndustries(prev => 
      prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind]
    );
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-sm mb-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1">
          <label className="block text-xs font-bold text-muted mb-1">搜索</label>
          <div className="relative">
            <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted"></i>
            <input 
              type="text" 
              placeholder="企业名称 / 行业" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApply()}
              className="w-full bg-base border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-main focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Risk Level */}
        <div>
          <label className="block text-xs font-bold text-muted mb-1">风险等级</label>
          <select 
            value={riskLevel} 
            onChange={(e) => setRiskLevel(e.target.value)}
            className="w-full md:w-32 bg-base border border-border rounded-lg px-3 py-2 text-sm text-main focus:outline-none focus:border-primary"
          >
            <option value="All">全部</option>
            <option value="High">高风险</option>
            <option value="Medium">中风险</option>
            <option value="Low">低风险</option>
          </select>
        </div>

        {/* Risk Trend */}
        <div>
          <label className="block text-xs font-bold text-muted mb-1">风险趋势</label>
          <select 
            value={riskTrend} 
            onChange={(e) => setRiskTrend(e.target.value)}
            className="w-full md:w-32 bg-base border border-border rounded-lg px-3 py-2 text-sm text-main focus:outline-none focus:border-primary"
          >
            <option value="All">全部</option>
            <option value="Rising">上升</option>
            <option value="Stable">平稳</option>
            <option value="Declining">下降</option>
          </select>
        </div>

        {/* Score Range */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-xs font-bold text-muted mb-1">风险分数 ({scoreRange[0]} - {scoreRange[1]})</label>
          <div className="flex items-center gap-2 h-9">
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={scoreRange[0]} 
              onChange={(e) => setScoreRange([Math.min(parseInt(e.target.value), scoreRange[1]), scoreRange[1]])}
              className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer"
            />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={scoreRange[1]} 
              onChange={(e) => setScoreRange([scoreRange[0], Math.max(parseInt(e.target.value), scoreRange[0])])}
              className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-end gap-2">
          <button 
            onClick={handleApply}
            className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            筛选
          </button>
          <button 
            onClick={handleReset}
            className="bg-surface border border-border hover:bg-elevated text-body px-4 py-2 rounded-lg text-sm font-bold transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      {/* Industries (Optional expansion) */}
      {industries.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <label className="block text-xs font-bold text-muted mb-2">行业筛选</label>
          <div className="flex flex-wrap gap-2">
            {industries.map(ind => (
              <button
                key={ind}
                onClick={() => toggleIndustry(ind)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                  selectedIndustries.includes(ind) 
                    ? 'bg-primary/20 text-primary border-primary/30' 
                    : 'bg-base text-muted border-border hover:border-primary/50'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
