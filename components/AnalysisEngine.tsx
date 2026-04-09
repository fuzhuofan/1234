
import React, { useState, useEffect, useRef } from 'react';
import { analyzeFinancialText } from '../services/geminiService'; // Fallback
import { runAgentAnalysis, generateRiskReport } from '../services/openClawService'; // Agent API
import { RiskAnalysisResult, SystemConfig, ReportData } from '../types';
import KnowledgeGraph from './KnowledgeGraph';
import ReportModal from './ReportModal';

interface AnalysisEngineProps {
  config: SystemConfig;
}

const AnalysisEngine: React.FC<AnalysisEngineProps> = ({ config }) => {
  const [subjectInput, setSubjectInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agentLogs, setAgentLogs] = useState<string[]>([]); // Real-time thinking logs
  const logsEndRef = useRef<HTMLDivElement>(null);

  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [result, setResult] = useState<RiskAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [report, setReport] = useState<ReportData | null>(null);

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentLogs]);

  const addLog = (log: string) => {
    const time = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    setAgentLogs(prev => [...prev, `[${time}] ${log}`]);
  };

  const handleAgentRun = async () => {
    if (!subjectInput.trim()) return;
    
    setIsLoading(true);
    setResult(null);
    setErrorMsg('');
    setAgentLogs([]); // Clear previous logs
    setReport(null);

    addLog(`Agent 启动: 目标主体 "${subjectInput}"`);

    try {
      let data: RiskAnalysisResult;
      
      if (config.apiKey) {
        addLog(`连接 AI 神经中枢 (OpenClaw)...`);
        // Use the new Agent function that searches real-time data
        data = await runAgentAnalysis(subjectInput, config, (stepMsg) => {
            addLog(stepMsg);
        });
        addLog(`分析完成: 风险画像构建完毕。`);
      } else {
        addLog(`[警告] 未检测到 API Key，切换至离线演示模式...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        addLog(`模拟全网检索... 发现 3 条相关记录`);
        await new Promise(resolve => setTimeout(resolve, 800));
        addLog(`正在生成演示数据...`);
        data = await analyzeFinancialText(subjectInput); // Fallback
      }
      
      setResult(data);
    } catch (e: any) {
      console.error(e);
      addLog(`[错误] 任务失败: ${e.message}`);
      setErrorMsg(e.message || "Analysis failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateReport = async () => {
     if (!result || !config.apiKey) return;
     setIsGeneratingReport(true);
     try {
         const reportData = await generateRiskReport(result, config);
         setReport(reportData);
     } catch (e) {
         setErrorMsg("Report generation failed");
     } finally {
         setIsGeneratingReport(false);
     }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in overflow-y-auto relative">
      {report && <ReportModal report={report} onClose={() => setReport(null)} />}

      {/* --- Agent Command Center --- */}
      <div className="bg-surface rounded-xl shadow-lg border border-border p-6 flex-shrink-0 flex flex-col lg:flex-row gap-6">
        
        {/* Input Area */}
        <div className="flex-1 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-main flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white text-sm">
                 <i className="fa-solid fa-robot"></i>
              </div>
              信贷与信誉双控 Agent 指挥台
            </h2>
            <p className="text-sm text-muted mt-1">输入中小银行客户名称或相关主体，Agent 将主动检索全网实时数据并生成信贷与信誉双维度风险画像。</p>
          </div>

          <div className="relative">
             <input 
                type="text"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAgentRun()}
                placeholder="请输入目标主体名称 (例如: 某某城商行, 某某制造业龙头)"
                className="w-full bg-base border border-border rounded-lg px-4 py-4 text-lg text-main focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-inner"
             />
             <button 
                className="absolute right-2 top-2 bottom-2 bg-primary hover:bg-primary-hover text-white px-6 rounded-md font-bold transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                onClick={handleAgentRun}
                disabled={isLoading || !subjectInput}
             >
                {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-magnifying-glass-chart"></i>}
                {isLoading ? 'Agent 运行中...' : '开始侦测'}
             </button>
          </div>

          {/* Preset Buttons */}
          <div className="flex gap-2">
             <span className="text-xs text-muted py-1">热搜主体:</span>
             {['某城商行支行', '传统制造业龙头B', '华南某地产集团', '新能源汽车新势力'].map(name => (
                 <button 
                   key={name}
                   onClick={() => setSubjectInput(name)}
                   className="text-xs bg-elevated hover:bg-border text-body px-2 py-1 rounded transition-colors border border-border"
                 >
                   {name}
                 </button>
             ))}
          </div>
        </div>

        {/* Real-time Log Terminal */}
        <div className="w-full lg:w-1/3 bg-black/90 rounded-lg border border-slate-700 p-4 font-mono text-xs flex flex-col shadow-inner h-48 lg:h-auto">
           <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
              <span className="text-green-500 font-bold"><i className="fa-solid fa-terminal mr-2"></i>AGENT_LOGS</span>
              {isLoading && <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>}
           </div>
           <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
              {agentLogs.length === 0 && <div className="text-slate-500 italic">等待任务指令...</div>}
              {agentLogs.map((log, i) => (
                 <div key={i} className="text-slate-300 break-all animate-slide-up">
                    <span className="text-blue-500 mr-2">➜</span>{log}
                 </div>
              ))}
              <div ref={logsEndRef} />
           </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-danger/10 text-danger text-sm p-4 rounded-lg border border-danger/20 flex items-center gap-3">
            <i className="fa-solid fa-triangle-exclamation text-xl"></i>
            <div>
               <div className="font-bold">分析中断</div>
               <div>{errorMsg}</div>
            </div>
        </div>
      )}

      {/* --- Result Dashboard --- */}
      {result && (
        <div className="grid grid-cols-12 gap-6 animate-slide-up pb-8 flex-1">
          
          {/* Left: Risk Scorecard (4 cols) */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
             {/* Main Score Card */}
             <div className="bg-surface rounded-xl border border-border p-6 shadow-lg text-center relative overflow-hidden group">
                <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${result.profile.riskLevel === 'High' ? 'from-red-600 to-orange-600' : 'from-green-500 to-emerald-500'}`}></div>
                
                <h3 className="text-2xl font-bold text-main mb-1 mt-2">{result.profile.subjectId}</h3>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-elevated text-muted border border-border mb-4">
                    {result.profile.subjectType} | {result.profile.profileId}
                </span>
                
                <div className="relative flex items-center justify-center my-6">
                   {/* Animated Ring */}
                   <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center ${
                       result.profile.riskLevel === 'High' ? 'border-danger/30' : 'border-success/30'
                   }`}>
                       <div className={`w-24 h-24 rounded-full border-4 flex items-col flex-col items-center justify-center shadow-2xl ${
                           result.profile.riskLevel === 'High' ? 'bg-danger border-white/20' : 'bg-success border-white/20'
                       }`}>
                          <span className="text-3xl font-black text-white">{result.profile.riskScore}</span>
                          <span className="text-[10px] text-white/80 uppercase">Risk Score</span>
                       </div>
                   </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-left bg-elevated/30 p-4 rounded-lg border border-border">
                   <div>
                      <div className="text-xs text-muted">风险趋势</div>
                      <div className="font-bold text-main flex items-center gap-1 text-sm">
                         {result.profile.riskTrend === 'Rising' ? <><i className="fa-solid fa-arrow-trend-up text-danger"></i> <span className="text-danger">上升 (Rising)</span></> : 
                          result.profile.riskTrend === 'Declining' ? <><i className="fa-solid fa-arrow-trend-down text-success"></i> <span className="text-success">下降 (Declining)</span></> :
                          <><i className="fa-solid fa-minus text-warning"></i> <span className="text-warning">平稳 (Stable)</span></>}
                      </div>
                   </div>
                   <div>
                      <div className="text-xs text-muted">AI 置信度</div>
                      <div className="font-bold text-main text-sm flex items-center gap-1">
                          <i className="fa-solid fa-check-double text-primary"></i>
                          {(result.profile.confidence * 100).toFixed(0)}%
                      </div>
                   </div>
                </div>
             </div>

             {/* Decision Advice Card */}
             <div className="bg-surface rounded-xl border border-border p-6 shadow-lg">
                <h4 className="font-bold text-main mb-4 flex items-center gap-2 border-b border-border pb-2">
                   <i className="fa-solid fa-gavel text-purple-500"></i> AI 决策建议
                </h4>
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-muted">信贷准入</span>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                         result.profile.decisionAdvice.creditGranting === 'Reject' ? 'bg-danger/20 text-danger' : 
                         result.profile.decisionAdvice.creditGranting === 'Approve' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
                      }`}>{
                         result.profile.decisionAdvice.creditGranting === 'Reject' ? '拒绝准入' :
                         result.profile.decisionAdvice.creditGranting === 'Approve' ? '建议通过' : '审慎介入'
                      }</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-muted">贷后管理</span>
                      <span className="font-bold text-main text-sm">{
                         result.profile.decisionAdvice.postLoanManagement === 'Normal' ? '常规监控' :
                         result.profile.decisionAdvice.postLoanManagement === 'Watchlist' ? '列入观察名单' : '建议提前收回'
                      }</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-sm text-muted">合规复核</span>
                      <span className={`font-bold text-sm ${result.profile.decisionAdvice.complianceReview ? 'text-warning' : 'text-success'}`}>
                          {result.profile.decisionAdvice.complianceReview ? '⚠️ 需要人工介入' : '✅ 自动通过'}
                      </span>
                   </div>
                </div>
             </div>
          </div>

          {/* Right: Detailed Analysis (8 cols) */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
             {/* Agent Summary Bubble */}
             <div className="bg-surface rounded-xl border border-border p-6 shadow-lg relative">
                <div className="absolute -top-3 -left-3 bg-primary text-white p-2 rounded-lg shadow-lg">
                    <i className="fa-solid fa-comment-dots"></i>
                </div>
                <h4 className="font-bold text-main mb-3 ml-6">Agent 综合研判摘要</h4>
                <div className="bg-base/50 p-4 rounded-lg border border-border text-body leading-relaxed text-sm font-medium">
                   {result.profile.summary}
                </div>
                <div className="mt-3 flex gap-2 text-xs text-muted justify-end">
                   <span><i className="fa-solid fa-clock mr-1"></i>更新于: {result.profile.lastUpdated}</span>
                   <span><i className="fa-solid fa-database mr-1"></i>数据源: 实时互联网检索</span>
                </div>
             </div>

             {/* Dimensions Grid */}
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.entries(result.profile.dimensions).map(([key, value]) => {
                   const labelMap: Record<string, string> = {
                      creditRisk: '信贷风险',
                      marketRisk: '市场风险',
                      operationalRisk: '操作风险',
                      complianceRisk: '合规风险',
                      brandRisk: '信誉风险'
                   };
                   return (
                   <div key={key} className="bg-surface border border-border p-4 rounded-lg flex flex-col items-center justify-center hover:bg-elevated transition-colors">
                      <div className="text-xs text-muted mb-2 uppercase tracking-wide">{labelMap[key] || key}</div>
                      <div className="relative w-16 h-16">
                          <svg className="w-full h-full transform -rotate-90">
                             <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-elevated" />
                             <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" 
                                className={`${value > 70 ? 'text-danger' : value > 40 ? 'text-warning' : 'text-success'}`}
                                strokeDasharray={175.84}
                                strokeDashoffset={175.84 - (175.84 * value) / 100}
                             />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center font-bold text-main">
                             {value}
                          </div>
                      </div>
                   </div>
                )})}
             </div>

             {/* Strategy & Graph */}
             <div className="bg-surface rounded-xl border border-border p-6 shadow-lg flex flex-col gap-6">
                
                {/* Active Strategy Section */}
                <div className="bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border border-primary/20 rounded-lg p-5">
                   <h5 className="font-bold text-primary mb-2 flex items-center gap-2">
                      <i className="fa-solid fa-chess-knight"></i> 推荐应对策略 (Active Strategy)
                   </h5>
                   <p className="text-sm text-body leading-relaxed">
                      {result.activeStrategy}
                   </p>
                </div>

                {/* Graph */}
                <div className="h-64 bg-base rounded border border-border overflow-hidden relative">
                    <div className="absolute top-2 left-2 z-10 bg-surface/80 px-2 py-1 rounded text-xs text-muted border border-border">
                        <i className="fa-solid fa-share-nodes mr-1"></i> 风险传导图谱
                    </div>
                    {result.knowledgeGraph ? (
                        <KnowledgeGraph nodes={result.knowledgeGraph.nodes} links={result.knowledgeGraph.links} theme={config.theme} />
                    ) : <div className="flex items-center justify-center h-full text-muted">暂无图谱数据</div>}
                </div>

                {/* Report Generation */}
                <div className="flex justify-end">
                    {config.apiKey ? (
                      <button 
                        onClick={handleGenerateReport}
                        disabled={isGeneratingReport}
                        className="bg-surface hover:bg-elevated text-main border border-border px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 hover:shadow-md"
                      >
                        {isGeneratingReport ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-file-contract"></i>}
                        {isGeneratingReport ? 'AI 正在撰写报告...' : '生成信贷与信誉双控专报 (PDF)'}
                      </button>
                    ) : (
                      <div className="text-xs text-muted italic">配置 API Key 后可生成详细报告</div>
                    )}
                </div>
             </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisEngine;
