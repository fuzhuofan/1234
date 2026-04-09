import React, { useState, useMemo } from 'react';
import { EnterpriseData } from '../types';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { ReportGenerator } from './ReportGenerator';

interface EnterpriseDetailModalProps {
  enterprise: EnterpriseData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EnterpriseDetailModal: React.FC<EnterpriseDetailModalProps> = ({ enterprise, isOpen, onClose }) => {
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Mock trend data for 12 months, using a deterministic approach based on enterprise id to avoid impure function warning
  const trendData = useMemo(() => {
    if (!enterprise) return [];
    let seed = enterprise.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };
    
    return Array.from({ length: 12 }).map((_, i) => ({
      month: `${i + 1}月`,
      score: Math.max(0, Math.min(100, Math.round(enterprise.riskScore + (random() * 20 - 10))))
    }));
  }, [enterprise]);

  if (!isOpen || !enterprise) return null;

  const radarData = [
    { subject: '信贷风险', A: enterprise.creditRisk, fullMark: 100 },
    { subject: '市场风险', A: enterprise.marketRisk, fullMark: 100 },
    { subject: '操作风险', A: enterprise.operationalRisk, fullMark: 100 },
    { subject: '合规风险', A: enterprise.complianceRisk, fullMark: 100 },
    { subject: '信誉风险', A: enterprise.brandRisk, fullMark: 100 },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="bg-base w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-border">
          {/* Header */}
          <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-main">{enterprise.name}</h2>
              <span className={`px-2 py-1 rounded text-xs font-bold border ${
                enterprise.riskLevel === 'High' ? 'bg-danger/10 text-danger border-danger/20' :
                enterprise.riskLevel === 'Medium' ? 'bg-warning/10 text-warning border-warning/20' :
                'bg-success/10 text-success border-success/20'
              }`}>
                {enterprise.riskLevel} Risk
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsReportOpen(true)}
                className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
              >
                <i className="fa-solid fa-file-contract"></i>
                生成报告
              </button>
              <button onClick={onClose} className="text-muted hover:text-main transition-colors">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Basic Info */}
              <div className="md:col-span-1 space-y-4">
                <div className="bg-surface border border-border rounded-xl p-4">
                  <h3 className="text-sm font-bold text-muted mb-4 border-b border-border pb-2">基础信息</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">行业</span>
                      <span className="text-main font-medium">{enterprise.industry}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">综合风险分</span>
                      <span className={`font-bold font-mono ${
                        enterprise.riskScore > 80 ? 'text-danger' : 
                        enterprise.riskScore > 50 ? 'text-warning' : 'text-success'
                      }`}>{enterprise.riskScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">风险趋势</span>
                      <span className="text-main font-medium">{
                        enterprise.riskTrend === 'Rising' ? <span className="text-danger"><i className="fa-solid fa-arrow-trend-up mr-1"></i>上升</span> :
                        enterprise.riskTrend === 'Stable' ? <span className="text-warning"><i className="fa-solid fa-minus mr-1"></i>平稳</span> :
                        <span className="text-success"><i className="fa-solid fa-arrow-trend-down mr-1"></i>下降</span>
                      }</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">员工人数</span>
                      <span className="text-main font-medium">{enterprise.employeeCount || '未知'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">最后更新</span>
                      <span className="text-main font-medium">{enterprise.lastUpdate || '未知'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-4">
                  <h3 className="text-sm font-bold text-muted mb-4 border-b border-border pb-2">财务指标 (万元)</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">营业收入</span>
                      <span className="text-main font-medium">{enterprise.revenue?.toLocaleString() || '未知'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">净利润</span>
                      <span className={`font-medium ${enterprise.profit && enterprise.profit < 0 ? 'text-danger' : 'text-success'}`}>
                        {enterprise.profit?.toLocaleString() || '未知'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">总资产</span>
                      <span className="text-main font-medium">{enterprise.assets?.toLocaleString() || '未知'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">总负债</span>
                      <span className="text-main font-medium">{enterprise.liabilities?.toLocaleString() || '未知'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-4">
                  <h3 className="text-sm font-bold text-muted mb-4 border-b border-border pb-2">处置建议</h3>
                  <div className="space-y-3">
                    {enterprise.riskLevel === 'High' ? (
                      <>
                        <p className="text-sm text-danger font-medium"><i className="fa-solid fa-triangle-exclamation mr-2"></i>建议立即采取风险缓释措施</p>
                        <button className="w-full bg-danger hover:bg-danger-hover text-white py-2 rounded-lg text-sm font-bold transition-colors">
                          发起提前还款流程
                        </button>
                      </>
                    ) : enterprise.riskLevel === 'Medium' ? (
                      <>
                        <p className="text-sm text-warning font-medium"><i className="fa-solid fa-eye mr-2"></i>建议列入重点观察名单</p>
                        <button className="w-full bg-warning hover:bg-warning-hover text-white py-2 rounded-lg text-sm font-bold transition-colors">
                          调整授信额度
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-success font-medium"><i className="fa-solid fa-check-circle mr-2"></i>风险可控，建议维持现状</p>
                        <button className="w-full bg-success hover:bg-success-hover text-white py-2 rounded-lg text-sm font-bold transition-colors">
                          自动审批通过
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="md:col-span-2 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-surface border border-border rounded-xl p-4 h-64">
                    <h3 className="text-sm font-bold text-muted mb-2">风险五维雷达图</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                        <PolarGrid stroke="#4A5568" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#A0AEC0', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="风险分" dataKey="A" stroke="#F56565" fill="#F56565" fillOpacity={0.5} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E2A3A', borderColor: '#4A5568', color: '#fff' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-surface border border-border rounded-xl p-4 h-64">
                    <h3 className="text-sm font-bold text-muted mb-2">近12个月风险趋势</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2C3A4B" vertical={false} />
                        <XAxis dataKey="month" stroke="#A0AEC0" fontSize={10} tickLine={false} />
                        <YAxis stroke="#A0AEC0" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#1E2A3A', borderColor: '#4A5568', color: '#fff' }} />
                        <Line type="monotone" dataKey="score" stroke="#ED8936" strokeWidth={2} dot={{ r: 3, fill: '#ED8936' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-4">
                  <h3 className="text-sm font-bold text-muted mb-4 border-b border-border pb-2">关联预警与新闻</h3>
                  <div className="space-y-3">
                    {enterprise.alertCount ? (
                      <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg flex items-start gap-3">
                        <i className="fa-solid fa-bell text-danger mt-1"></i>
                        <div>
                          <div className="text-sm font-bold text-danger">发现 {enterprise.alertCount} 条高风险预警</div>
                          <div className="text-xs text-muted mt-1">涉及司法诉讼、股权冻结等重大负面事件。</div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-success/10 border border-success/20 rounded-lg flex items-start gap-3">
                        <i className="fa-solid fa-bell-slash text-success mt-1"></i>
                        <div className="text-sm font-bold text-success">暂无重大风险预警</div>
                      </div>
                    )}
                    
                    {enterprise.newsCount ? (
                      <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg flex items-start gap-3">
                        <i className="fa-regular fa-newspaper text-primary mt-1"></i>
                        <div>
                          <div className="text-sm font-bold text-primary">近期有 {enterprise.newsCount} 条相关舆情</div>
                          <div className="text-xs text-muted mt-1">建议关注近期媒体报道及市场情绪变化。</div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Related Enterprises (Risk Transmission) */}
                <div className="bg-surface border border-border rounded-xl p-4">
                  <h3 className="text-sm font-bold text-muted mb-4 border-b border-border pb-2">关联企业风险传染分析</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { name: '上游供应商A', relation: '供应链', risk: 'High', score: 85 },
                      { name: '控股子公司B', relation: '股权', risk: 'Medium', score: 62 },
                      { name: '担保企业C', relation: '担保', risk: 'Low', score: 30 }
                    ].map((rel, idx) => (
                      <div key={idx} className="p-3 bg-base border border-border rounded-lg flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                          <span className="text-sm font-bold text-main">{rel.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            rel.risk === 'High' ? 'bg-danger/10 text-danger' :
                            rel.risk === 'Medium' ? 'bg-warning/10 text-warning' :
                            'bg-success/10 text-success'
                          }`}>{rel.score}分</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted">
                          <i className="fa-solid fa-link text-[10px]"></i>
                          <span>{rel.relation}</span>
                        </div>
                        {rel.risk === 'High' && (
                          <div className="text-[10px] text-danger mt-1">
                            <i className="fa-solid fa-arrow-right mr-1"></i>
                            风险传染概率: 高
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      </div>
      {isReportOpen && (
        <ReportGenerator enterprise={enterprise} onClose={() => setIsReportOpen(false)} />
      )}
    </>
  );
};
