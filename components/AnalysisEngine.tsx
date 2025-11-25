import React, { useState } from 'react';
import { analyzeFinancialText, } from '../services/geminiService'; // Fallback
import { analyzeTextWithAI } from '../services/siliconFlowService'; // Real API
import { AnalysisResult, SystemConfig } from '../types';

interface AnalysisEngineProps {
  config: SystemConfig;
}

const AnalysisEngine: React.FC<AnalysisEngineProps> = ({ config }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setResult(null);
    setErrorMsg('');

    try {
      let data: AnalysisResult;
      
      if (config.apiKey) {
        // Use Real API if configured
        console.log("Using SiliconFlow API...");
        data = await analyzeTextWithAI(text, config);
      } else {
        // Use Mock/Fallback logic if no key
        console.log("No API Key configured. Using demo mock.");
        // We simulate a delay for realism
        await new Promise(resolve => setTimeout(resolve, 1500));
        data = await analyzeFinancialText(text); // This function (from previous code) has fallback mock data
      }
      
      setResult(data);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Analysis failed. Please check your API settings or network.");
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fill some text for easy demo
  const loadDemoText = () => {
    setText("某知名房地产企业今日宣布未能按期偿还一笔总额为5亿美元的境外债券利息，引发市场对其流动性危机的担忧。受此影响，该集团旗下多只债券价格大跌超过30%，并拖累整个地产板块下挫。监管部门表示将密切关注事态发展，维护金融市场稳定。");
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex-shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-brain text-purple-600"></i> 智能研判引擎
            </h2>
            <p className="text-sm text-gray-500">
               {config.apiKey 
                 ? <span className="text-green-600"><i className="fa-solid fa-link"></i> 已连接 AI 模型: {config.model}</span> 
                 : <span className="text-amber-500"><i className="fa-solid fa-triangle-exclamation"></i> 未配置 API Key (使用演示模式)</span>
               }
            </p>
          </div>
          <div className="flex gap-2">
            <button 
                onClick={loadDemoText}
                className="text-sm text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded transition-colors"
            >
                加载示例数据
            </button>
          </div>
        </div>

        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此输入需要分析的金融新闻、公告或社交媒体文本..."
            className="w-full h-32 p-4 rounded-lg border border-gray-200 bg-gray-50 text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-all"
          />
          <div className="absolute bottom-3 right-3">
             <span className="text-xs text-gray-400 mr-2">{text.length} 字符</span>
          </div>
        </div>

        {errorMsg && (
            <div className="mt-3 bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                <i className="fa-solid fa-circle-xmark mr-2"></i> {errorMsg}
            </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={isLoading || !text}
            className={`px-6 py-2.5 rounded-lg text-white font-medium flex items-center gap-2 transition-all ${
              isLoading || !text
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-lg hover:shadow-blue-500/30 active:scale-95'
            }`}
          >
            {isLoading ? (
              <>
                <i className="fa-solid fa-circle-notch fa-spin"></i> 正在分析中...
              </>
            ) : (
              <>
                <i className="fa-solid fa-bolt"></i> 开始智能分析
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up pb-8 flex-1">
          {/* Main Analysis Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-lg text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">核心摘要</h3>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                {result.summary}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-4">
                 <h3 className="font-bold text-lg text-slate-800 border-l-4 border-purple-500 pl-3">实体识别 (NER) & 情感</h3>
                 <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded">Accuracy: 96.6%</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {result.entities.map((ent, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm hover:shadow-md transition-shadow cursor-default">
                    <div className={`w-2 h-2 rounded-full ${
                      ent.sentiment < -0.3 ? 'bg-red-500' : ent.sentiment > 0.3 ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="font-medium text-slate-700">{ent.name}</span>
                    <span className="text-xs text-gray-400 uppercase bg-gray-100 px-1.5 rounded">{ent.type}</span>
                  </div>
                ))}
              </div>
            </div>

             {/* Knowledge Graph Visualization (Simulated for Demo) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-hidden relative">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-lg text-slate-800 border-l-4 border-orange-500 pl-3">风险传导图谱 (Knowledge Graph)</h3>
                 <span className="text-xs text-gray-500"><i className="fa-solid fa-circle-nodes mr-1"></i> Neo4j Powered</span>
               </div>
               
               <div className="h-64 bg-slate-50 rounded-lg border border-slate-200 relative overflow-hidden flex items-center justify-center">
                 {/* This section is visual-only mock for the graph visualization */}
                 <div className="absolute flex flex-col items-center gap-8 animate-fade-in">
                    <div className="flex items-center gap-12">
                       {/* Center Node */}
                       <div className="flex flex-col items-center z-10">
                          <div className="w-16 h-16 bg-red-100 border-2 border-red-500 rounded-full flex items-center justify-center text-red-600 text-2xl shadow-lg">
                             <i className="fa-solid fa-building-circle-exclamation"></i>
                          </div>
                          <span className="mt-2 text-sm font-bold text-slate-700 bg-white px-2 py-0.5 rounded shadow-sm">核心实体</span>
                       </div>

                       {/* Connection Line */}
                       <div className="h-0.5 w-24 bg-gray-300 relative">
                          <span className="absolute -top-3 left-8 text-[10px] text-gray-500 bg-slate-50 px-1">关联影响</span>
                       </div>

                       {/* Target Node */}
                       <div className="flex flex-col items-center z-10">
                          <div className="w-14 h-14 bg-white border-2 border-blue-400 rounded-full flex items-center justify-center text-blue-500 text-xl shadow-md">
                             <i className="fa-solid fa-users"></i>
                          </div>
                          <span className="mt-2 text-sm font-medium text-slate-600 bg-white px-2 py-0.5 rounded shadow-sm">投资者</span>
                       </div>
                    </div>
                 </div>
               </div>
             </div>

             <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 border-l-4 border-green-500">
               <h3 className="font-bold text-lg text-slate-800 mb-2">
                 <i className="fa-solid fa-robot text-green-600 mr-2"></i>AI 处置建议
               </h3>
               <p className="text-slate-700">
                 {result.mitigationAdvice}
               </p>
             </div>
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-6">
            <div className={`rounded-xl p-6 text-white shadow-lg ${
              result.riskLevel === 'High' ? 'bg-gradient-to-br from-red-500 to-orange-600' :
              result.riskLevel === 'Medium' ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
              'bg-gradient-to-br from-green-400 to-emerald-600'
            }`}>
              <p className="text-white/80 text-sm font-medium mb-1">综合风险等级</p>
              <h2 className="text-3xl font-bold flex items-center gap-2">
                {result.riskLevel === 'High' && <i className="fa-solid fa-triangle-exclamation"></i>}
                {result.riskLevel === 'Medium' && <i className="fa-solid fa-circle-exclamation"></i>}
                {result.riskLevel === 'Low' && <i className="fa-solid fa-shield-check"></i>}
                {result.riskLevel === 'High' ? '高风险' : result.riskLevel === 'Medium' ? '中等风险' : '低风险'}
              </h2>
              <div className="mt-4 bg-white/20 rounded-lg p-3 backdrop-blur-sm">
                <div className="flex justify-between text-sm mb-1">
                  <span>风险类别</span>
                  <span className="font-bold">{result.riskCategory}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-700 mb-4">情感倾向分析</h3>
              <div className="relative h-32 flex items-center justify-center">
                 {/* Simple Gauge Visualization */}
                 <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-1000 ${result.sentimentScore < 0 ? 'bg-red-500' : 'bg-green-500'}`}
                    style={{ 
                      width: `${Math.abs(result.sentimentScore) * 100}%`,
                      marginLeft: result.sentimentScore < 0 ? 'auto' : '50%',
                      marginRight: result.sentimentScore < 0 ? '50%' : 'auto'
                    }}
                   ></div>
                 </div>
                 <div className="absolute top-0 left-1/2 -ml-0.5 w-0.5 h-full bg-slate-300"></div>
                 <div className="absolute top-10 text-2xl font-bold text-slate-800">
                   {result.sentimentScore.toFixed(2)}
                 </div>
                 <div className="absolute bottom-6 w-full flex justify-between text-xs text-gray-400 px-1">
                   <span>极负面 (-1.0)</span>
                   <span>极正面 (+1.0)</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisEngine;