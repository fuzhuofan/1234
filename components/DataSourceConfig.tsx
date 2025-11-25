import React, { useState, useEffect, useRef } from 'react';
import { SystemConfig } from '../types';
import { generateStreamingDataWithAI } from '../services/siliconFlowService';

interface CapturedData {
  id: number;
  time: string;
  source: string;
  title: string;
  sentiment: string;
  type: 'QUOTE' | 'NEWS';
  value?: number;
}

interface DataSourceConfigProps {
  config: SystemConfig;
}

const DataSourceConfig: React.FC<DataSourceConfigProps> = ({ config }) => {
  const [isCollecting, setIsCollecting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [capturedData, setCapturedData] = useState<CapturedData[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const [keywords, setKeywords] = useState('恒大地产, 违约, 破产, 降息, 银行理财');
  const [sources, setSources] = useState({
    weibo: true,
    xueqiu: true,
    eastmoney: true,
    caixin: false,
    pboc: true
  });

  // Effect for Streaming Data via AI
  useEffect(() => {
      let aiInterval: any;
      
      const fetchStreamData = async () => {
          if (!isCollecting || !config.apiKey) return;
          
          try {
              const dataItems = await generateStreamingDataWithAI(keywords, config);
              const timestamp = new Date().toISOString().split('T')[1].slice(0, 12);
              
              dataItems.forEach(item => {
                  const newItem: CapturedData = {
                      id: Date.now() + Math.random(),
                      time: timestamp,
                      source: item.source,
                      title: item.title,
                      sentiment: item.sentiment,
                      type: item.type,
                      value: item.value
                  };
                  
                  // Update Table
                  setCapturedData(prev => [newItem, ...prev.slice(0, 8)]);
                  
                  // Update Logs
                  const logAction = item.type === 'QUOTE' ? 'TUSHARE_QUOTE_FETCH' : 'NLP_SENTIMENT_ANALYSIS';
                  setLogs(prev => [...prev.slice(-15), `[${timestamp}] [INFO] [${item.source.toUpperCase()}] ${logAction} | Payload: ${item.title.substring(0, 20)}...`]);
              });
          } catch (e) {
              console.warn("Stream fetch error", e);
          }
      };

      if (isCollecting && config.apiKey) {
          fetchStreamData(); // initial fetch
          aiInterval = setInterval(fetchStreamData, 5000); // 5s interval for streaming
      }
      
      return () => clearInterval(aiInterval);
  }, [isCollecting, config.apiKey, keywords, config]);


  // Fallback Simulation (Only if no API key)
  useEffect(() => {
    let interval: any;
    if (isCollecting && !config.apiKey) {
      interval = setInterval(() => {
        const timestamp = new Date().toISOString().split('T')[1].slice(0, 12);
        const randomSource = Object.keys(sources).filter(k => sources[k as keyof typeof sources])[Math.floor(Math.random() * 3)] || 'system';
        const actions = ['CRAWL_SUCCESS', 'PARSING', 'NLP_PROCESSING', 'ENTITY_EXTRACTED'];
        const action = actions[Math.floor(Math.random() * actions.length)];
        
        const newLog = `[${timestamp}] [INFO] [Source: ${randomSource.toUpperCase()}] Action: ${action} | Latency: ${Math.floor(Math.random() * 200)}ms`;
        setLogs(prev => [...prev.slice(-15), newLog]);

        if (Math.random() > 0.6) {
           const titles = [
             '某城商行理财产品净值波动公告 (Mock)',
             '房地产板块午后跳水，多股跌停 (Mock)',
             '监管部门加强对中小金融机构风险排查 (Mock)',
           ];
           const newItem: CapturedData = {
             id: Date.now(),
             time: timestamp,
             source: randomSource,
             title: titles[Math.floor(Math.random() * titles.length)],
             sentiment: Math.random() > 0.5 ? 'Negative' : 'Neutral',
             type: 'NEWS'
           };
           setCapturedData(prev => [newItem, ...prev.slice(0, 6)]);
        }

      }, 800);
    }
    return () => clearInterval(interval);
  }, [isCollecting, sources, config.apiKey]);

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const toggleSource = (key: keyof typeof sources) => {
    setSources(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">多源数据采集配置</h2>
          <p className="text-slate-500">
              {config.apiKey 
                ? <span className="text-green-600 font-bold"><i className="fa-solid fa-bolt"></i> AI 智能流式采集增强模式 (Streaming Mode)</span> 
                : "集成 30+ 金融数据源，支持 Kafka 实时流式处理 (Demo 模式)"}
          </p>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded text-sm border border-blue-100 flex items-center">
             <i className="fa-solid fa-server mr-2"></i> Nodes: 3 (Healthy)
           </span>
           <span className="px-3 py-1 bg-green-50 text-green-600 rounded text-sm border border-green-100 flex items-center">
             <i className="fa-solid fa-bolt mr-2"></i> TPS: 10,420
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-filter text-blue-500"></i> 采集关键词
            </h3>
            <textarea
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full h-32 p-3 rounded-lg border border-gray-200 bg-gray-50 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none transition-colors"
              placeholder="输入关键词，用逗号分隔..."
            />
          </div>

          <div>
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-solid fa-globe text-blue-500"></i> 数据源选择
            </h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <i className="fa-brands fa-weibo text-red-500 text-xl"></i>
                  <span className="text-sm font-medium">微博舆情 (Weibo)</span>
                </div>
                <input type="checkbox" checked={sources.weibo} onChange={() => toggleSource('weibo')} className="accent-blue-600 w-4 h-4" />
              </label>
              
              <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">雪</div>
                  <span className="text-sm font-medium">雪球 (Xueqiu)</span>
                </div>
                <input type="checkbox" checked={sources.xueqiu} onChange={() => toggleSource('xueqiu')} className="accent-blue-600 w-4 h-4" />
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">东</div>
                  <span className="text-sm font-medium">东方财富 (Eastmoney)</span>
                </div>
                <input type="checkbox" checked={sources.eastmoney} onChange={() => toggleSource('eastmoney')} className="accent-blue-600 w-4 h-4" />
              </label>

               <label className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <i className="fa-solid fa-building-columns text-slate-600 text-xl"></i>
                  <span className="text-sm font-medium">央行/银保监会 (Regulatory)</span>
                </div>
                <input type="checkbox" checked={sources.pboc} onChange={() => toggleSource('pboc')} className="accent-blue-600 w-4 h-4" />
              </label>
            </div>
          </div>

          <div className="mt-auto">
             <button
               onClick={() => setIsCollecting(!isCollecting)}
               className={`w-full py-3 rounded-lg font-bold text-white transition-all transform active:scale-95 shadow-lg ${
                 isCollecting 
                  ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30' 
                  : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30'
               }`}
             >
               {isCollecting ? (
                 <><i className="fa-solid fa-stop mr-2"></i> 停止流式采集</>
               ) : (
                 <><i className="fa-solid fa-play mr-2"></i> {config.apiKey ? '启动 AI 流式采集' : '启动模拟采集'}</>
               )}
             </button>
          </div>
        </div>

        {/* Real-time Visualization */}
        <div className="lg:col-span-2 flex flex-col gap-6 min-h-0">
           {/* Terminal */}
           <div className="h-64 bg-slate-900 rounded-xl shadow-lg p-4 font-mono text-xs flex flex-col overflow-hidden border border-slate-700">
             <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-700">
               <div className="flex gap-2">
                 <div className="w-3 h-3 rounded-full bg-red-500"></div>
                 <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                 <div className="w-3 h-3 rounded-full bg-green-500"></div>
               </div>
               <span className="text-slate-400">root@lingxiu-engine:~# tail -f /var/log/kafka-stream.log</span>
             </div>
             
             <div ref={logContainerRef} className="flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
               <div className="text-green-400 opacity-50">System initialized. Waiting for command...</div>
               {logs.map((log, i) => (
                 <div key={i} className="text-blue-300 border-l-2 border-blue-500/30 pl-2 animate-pulse-fast">
                   {log}
                 </div>
               ))}
               {!isCollecting && logs.length > 0 && (
                 <div className="text-yellow-500 mt-2">Process paused by user.</div>
               )}
               {isCollecting && (
                 <div className="text-gray-500 animate-pulse">_</div>
               )}
             </div>
           </div>

           {/* Live Data Table Preview */}
           <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                 <h3 className="font-bold text-slate-800 text-sm">实时数据预览 (Live Stream)</h3>
                 <span className="text-xs text-gray-400">Updating...</span>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left text-sm">
                   <thead className="bg-gray-50 text-gray-500">
                      <tr>
                         <th className="p-3 font-medium">Time</th>
                         <th className="p-3 font-medium">Type</th>
                         <th className="p-3 font-medium">Source</th>
                         <th className="p-3 font-medium">Content / Quote</th>
                         <th className="p-3 font-medium">Sentiment / Value</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                      {capturedData.length === 0 ? (
                        <tr>
                           <td colSpan={5} className="p-8 text-center text-gray-400 italic">
                              等待采集任务启动... (Waiting for stream)
                           </td>
                        </tr>
                      ) : (
                        capturedData.map(item => (
                           <tr key={item.id} className="animate-slide-up hover:bg-blue-50/30">
                              <td className="p-3 text-gray-500 font-mono text-xs">{item.time}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  item.type === 'QUOTE' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                }`}>{item.type}</span>
                              </td>
                              <td className="p-3"><span className="px-2 py-0.5 rounded bg-gray-100 text-xs font-semibold text-gray-600 uppercase">{item.source}</span></td>
                              <td className="p-3 text-slate-700 truncate max-w-xs">{item.title}</td>
                              <td className="p-3">
                                 {item.type === 'QUOTE' ? (
                                    <span className="font-mono font-bold text-slate-700">{item.value?.toFixed(2)}</span>
                                 ) : (
                                    <span className={`px-2 py-0.5 rounded text-xs ${
                                        item.sentiment === 'Negative' ? 'bg-red-100 text-red-700' :
                                        item.sentiment === 'Positive' ? 'bg-green-100 text-green-700' :
                                        'bg-gray-100 text-gray-700'
                                     }`}>
                                        {item.sentiment}
                                     </span>
                                 )}
                              </td>
                           </tr>
                        ))
                      )}
                   </tbody>
                </table>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DataSourceConfig;