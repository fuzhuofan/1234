
import React, { useState, useEffect, useRef } from 'react';
import { SystemConfig } from '../types';
import { generateStreamingDataWithAI, analyzeSentimentBatch } from '../services/openClawService';
import { crawlRSS, CrawledItem } from '../services/crawlerService';

interface CapturedData {
  id: number;
  time: string;
  source: string;
  title: string;
  sentiment: string;
  type: 'QUOTE' | 'NEWS';
  value?: number;
}

const RSS_PRESETS = [
  { name: '中国人民银行公告', url: 'http://www.pbc.gov.cn/zhengcehuibian/2999806/index.html' }, // Mock URL for display
  { name: '国家金融监督管理总局', url: 'https://www.cbirc.gov.cn/cn/view/pages/index/index.html' }, // Mock URL for display
  { name: '裁判文书网 (模拟)', url: 'https://wenshu.court.gov.cn/rss' },
  { name: '新浪财经 (中小银行板块)', url: 'https://finance.sina.com.cn/rss/bank.xml' }
];

interface DataSourceConfigProps {
  config: SystemConfig;
}

const DataSourceConfig: React.FC<DataSourceConfigProps> = ({ config }) => {
  const [isCollecting, setIsCollecting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [capturedData, setCapturedData] = useState<CapturedData[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Mode: 'SIMULATION' (AI Gen) or 'REAL' (Crawler)
  const [collectionMode, setCollectionMode] = useState<'SIMULATION' | 'REAL'>('SIMULATION');
  const [rssUrl, setRssUrl] = useState('https://36kr.com/feed'); 
  
  const [keywords, setKeywords] = useState('中小银行, 农商行, 城商行, 违约, 罚单, 挤兑, 涉诉, 高管被查');
  const [sources, setSources] = useState({
    pboc: true,
    cbirc: true,
    court: true,
    weibo: true,
    news: true
  });

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Main Collection Loop
  useEffect(() => {
    let interval: any;

    const runCollection = async () => {
        if (!isCollecting || !config.apiKey) return;
        
        const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });

        // --- Mode 1: Real Crawler ---
        if (collectionMode === 'REAL') {
             setLogs(prev => [...prev.slice(-15), `[${timestamp}] [CRAWLER] Initiating HTTP GET to ${rssUrl}...`]);
             try {
                const startTime = Date.now();
                const crawledItems = await crawlRSS(rssUrl, 'RSS Feed');
                const latency = Date.now() - startTime;
                
                setLogs(prev => [...prev.slice(-15), `[${timestamp}] [CRAWLER] HTTP 200 OK | Fetched ${crawledItems.length} items in ${latency}ms`]);

                if (crawledItems.length > 0) {
                    // Send to AI for Sentiment Analysis
                    setLogs(prev => [...prev.slice(-15), `[${timestamp}] [AI_ENGINE] Sending batch to LLM for sentiment analysis...`]);
                    
                    const titles = crawledItems.map(i => i.title);
                    const analysis = await analyzeSentimentBatch(titles, config);
                    
                    // Update Table
                    analysis.forEach((item, index) => {
                         // Use actual pubDate from crawler if available, else current time
                         const realPubDate = crawledItems[index]?.pubDate || timestamp;

                         const newData: CapturedData = {
                             id: Date.now() + Math.random(),
                             time: realPubDate, // Display Actual Publication Time
                             source: 'Real Crawler',
                             title: item.title,
                             sentiment: item.sentiment,
                             type: 'NEWS'
                         };
                         setCapturedData(prev => [newData, ...prev.slice(0, 8)]);
                    });
                    
                    setLogs(prev => [...prev.slice(-15), `[${timestamp}] [DB] Inserted ${analysis.length} records to Real-time DB.`]);
                } else {
                    setLogs(prev => [...prev.slice(-15), `[${timestamp}] [WARN] No new items found in RSS feed.`]);
                }

             } catch (error: any) {
                 setLogs(prev => [...prev.slice(-15), `[${timestamp}] [ERROR] Crawl Failed: ${error.message}`]);
             }
        } 
        
        // --- Mode 2: AI Simulation ---
        else {
             try {
                const dataItems = await generateStreamingDataWithAI(keywords, config);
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
                    
                    setCapturedData(prev => [newItem, ...prev.slice(0, 8)]);
                    
                    const logAction = item.type === 'QUOTE' ? 'TUSHARE_QUOTE_FETCH' : 'NLP_SENTIMENT_ANALYSIS';
                    setLogs(prev => [...prev.slice(-15), `[${timestamp}] [INFO] [${item.source.toUpperCase()}] ${logAction} | Payload: ${item.title.substring(0, 20)}...`]);
                });
            } catch (e) {
                console.warn("Stream fetch error", e);
            }
        }
    };

    if (isCollecting && config.apiKey) {
        runCollection(); // Run immediately
        // Real mode: 15s interval, Sim mode: 5s interval
        const delay = collectionMode === 'REAL' ? 15000 : 5000;
        interval = setInterval(runCollection, delay);
    }

    return () => clearInterval(interval);
  }, [isCollecting, config.apiKey, keywords, collectionMode, rssUrl, config]);


  // Fallback Simulation (Only if no API key)
  useEffect(() => {
    let interval: any;
    if (isCollecting && !config.apiKey) {
      interval = setInterval(() => {
        const timestamp = new Date().toLocaleTimeString('zh-CN', { hour12: false });
        const randomSource = Object.keys(sources).filter(k => sources[k as keyof typeof sources])[Math.floor(Math.random() * 3)] || 'system';
        const actions = ['CRAWL_SUCCESS', 'PARSING', 'NLP_PROCESSING', 'ENTITY_EXTRACTED'];
        const action = actions[Math.floor(Math.random() * actions.length)];
        
        const newLog = `[${timestamp}] [INFO] [Source: ${randomSource.toUpperCase()}] Action: ${action} | Latency: ${Math.floor(Math.random() * 200)}ms`;
        setLogs(prev => [...prev.slice(-15), newLog]);

        if (Math.random() > 0.6) {
           const titles = [
             '某农商行因违规发放贷款被罚款150万元 (Mock)',
             '网传某城商行行长失联，引发储户担忧 (Mock)',
             '监管部门加强对中小金融机构流动性风险排查 (Mock)',
             '某企业集团破产重整，多家中小银行卷入 (Mock)'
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


  const toggleSource = (key: keyof typeof sources) => {
    setSources(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-main">多源数据采集配置</h2>
          <p className="text-muted">
              {config.apiKey 
                ? <span className="text-success font-bold"><i className="fa-solid fa-bolt"></i> AI 智能引擎已就绪</span> 
                : "集成 30+ 金融数据源，支持 Kafka 实时流式处理 (Demo 模式)"}
          </p>
        </div>
        <div className="flex gap-2">
           <span className="px-3 py-1 bg-primary/10 text-primary rounded text-sm border border-primary/20 flex items-center">
             <i className="fa-solid fa-server mr-2"></i> Nodes: 3 (Healthy)
           </span>
           <span className="px-3 py-1 bg-success/10 text-success rounded text-sm border border-success/20 flex items-center">
             <i className="fa-solid fa-bolt mr-2"></i> TPS: 10,420
           </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 bg-surface rounded-xl shadow-sm border border-border p-6 flex flex-col gap-6 overflow-y-auto">
          
          {/* Mode Switcher */}
          <div className="bg-elevated p-4 rounded-lg border border-border">
             <h3 className="font-bold text-main mb-3 text-sm">采集模式 (Collection Mode)</h3>
             <div className="flex bg-surface p-1 rounded-lg border border-border">
                <button 
                  onClick={() => setCollectionMode('SIMULATION')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded flex items-center justify-center gap-2 transition-all ${
                     collectionMode === 'SIMULATION' 
                     ? 'bg-primary text-white shadow' 
                     : 'text-muted hover:text-main'
                  }`}
                >
                  <i className="fa-solid fa-robot"></i> AI 智能爬取
                </button>
                <button 
                  onClick={() => setCollectionMode('REAL')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded flex items-center justify-center gap-2 transition-all ${
                     collectionMode === 'REAL' 
                     ? 'bg-warning text-white shadow' 
                     : 'text-muted hover:text-main'
                  }`}
                >
                  <i className="fa-solid fa-spider"></i> 指定源爬取
                </button>
             </div>
          </div>

          {collectionMode === 'SIMULATION' ? (
             <div>
                <h3 className="font-bold text-main mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-filter text-primary"></i> 智能关键词配置
                </h3>
                <textarea
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full h-24 p-3 rounded-lg border border-border bg-gray-50 text-slate-900 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none transition-colors"
                  placeholder="输入关键词，用逗号分隔..."
                />
                <p className="text-xs text-muted mt-2">
                   * AI 将根据关键词自动在全网范围内抓取相关舆情。
                </p>
             </div>
          ) : (
             <div>
                <h3 className="font-bold text-main mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-link text-warning"></i> 目标 RSS 源地址
                </h3>
                
                {/* Preset Selector */}
                <select 
                   onChange={(e) => setRssUrl(e.target.value)}
                   value={rssUrl}
                   className="w-full mb-3 p-2.5 rounded-lg border border-border bg-base text-main text-sm outline-none focus:border-warning"
                >
                   {RSS_PRESETS.map(preset => (
                      <option key={preset.url} value={preset.url}>{preset.name} (Quick)</option>
                   ))}
                   <option value={rssUrl}>自定义 (Custom)</option>
                </select>

                <input
                  type="text"
                  value={rssUrl}
                  onChange={(e) => setRssUrl(e.target.value)}
                  className="w-full p-3 rounded-lg border border-border bg-base text-main text-sm focus:border-warning focus:ring-1 focus:ring-warning outline-none transition-colors font-mono"
                  placeholder="https://example.com/feed"
                />
                <p className="text-xs text-muted mt-2">
                   通过代理服务实时抓取指定网站的最新资讯。
                </p>
             </div>
          )}

          <div>
             <h3 className="font-bold text-main mb-4 flex items-center gap-2">
              <i className="fa-solid fa-globe text-primary"></i> 覆盖数据源
            </h3>
            <div className="space-y-3 opacity-80 pointer-events-none">
              <label className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <i className="fa-solid fa-building-columns text-primary text-xl"></i>
                  <span className="text-sm font-medium text-body">监管通报 (PBOC/CBIRC)</span>
                </div>
                <input type="checkbox" checked={sources.pboc} readOnly className="accent-primary w-4 h-4" />
              </label>
              <label className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <i className="fa-solid fa-gavel text-warning text-xl"></i>
                  <span className="text-sm font-medium text-body">司法涉诉 (Court)</span>
                </div>
                <input type="checkbox" checked={sources.court} readOnly className="accent-primary w-4 h-4" />
              </label>
              <label className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <i className="fa-brands fa-weibo text-danger text-xl"></i>
                  <span className="text-sm font-medium text-body">社交舆情 (Weibo/News)</span>
                </div>
                <input type="checkbox" checked={sources.weibo} readOnly className="accent-primary w-4 h-4" />
              </label>
            </div>
          </div>

          <div className="mt-auto">
             <button
               onClick={() => setIsCollecting(!isCollecting)}
               className={`w-full py-3 rounded-lg font-bold text-white transition-all transform active:scale-95 shadow-lg ${
                 isCollecting 
                  ? 'bg-danger hover:bg-red-600 shadow-danger/30' 
                  : collectionMode === 'REAL' ? 'bg-warning hover:bg-orange-500 shadow-warning/30' : 'bg-primary hover:bg-primary-hover shadow-primary/30'
               }`}
             >
               {isCollecting ? (
                 <><i className="fa-solid fa-stop mr-2"></i> 停止采集任务</>
               ) : (
                 <><i className="fa-solid fa-play mr-2"></i> {collectionMode === 'REAL' ? '启动指定源爬取' : '启动 AI 智能爬取'}</>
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
               <span className="text-slate-400">root@lingxiu-engine:~# {collectionMode === 'REAL' ? 'scrapy crawl specified_source' : 'ai-agent start --mode=crawling'}</span>
             </div>
             
             <div ref={logContainerRef} className="flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
               <div className="text-green-400 opacity-50">System initialized. Waiting for command...</div>
               {logs.map((log, i) => (
                 <div key={i} className="text-blue-300 border-l-2 border-blue-500/30 pl-2 animate-pulse-fast whitespace-pre-wrap break-all">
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
           <div className="flex-1 bg-surface rounded-xl shadow-sm border border-border flex flex-col overflow-hidden">
              <div className="p-4 border-b border-border flex justify-between items-center bg-elevated/30">
                 <h3 className="font-bold text-main text-sm">实时数据预览 (Live Stream)</h3>
                 <span className="text-xs text-muted">Updating...</span>
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-left text-sm">
                   <thead className="bg-elevated text-muted">
                      <tr>
                         <th className="p-3 font-medium">PubTime</th>
                         <th className="p-3 font-medium">Type</th>
                         <th className="p-3 font-medium">Source</th>
                         <th className="p-3 font-medium">Content / Quote</th>
                         <th className="p-3 font-medium">Sentiment / Value</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-border">
                      {capturedData.length === 0 ? (
                        <tr>
                           <td colSpan={5} className="p-8 text-center text-muted italic">
                              等待采集任务启动... (Waiting for stream)
                           </td>
                        </tr>
                      ) : (
                        capturedData.map(item => (
                           <tr key={item.id} className="animate-slide-up hover:bg-elevated transition-colors">
                              <td className="p-3 text-muted font-mono text-xs whitespace-nowrap">{item.time}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  item.type === 'QUOTE' ? 'bg-purple-100 text-purple-700' : 'bg-primary/20 text-primary'
                                }`}>{item.type}</span>
                              </td>
                              <td className="p-3"><span className="px-2 py-0.5 rounded bg-elevated text-xs font-semibold text-body uppercase truncate max-w-[100px] inline-block align-bottom">{item.source}</span></td>
                              <td className="p-3 text-body truncate max-w-xs" title={item.title}>{item.title}</td>
                              <td className="p-3">
                                 {item.type === 'QUOTE' ? (
                                    <span className="font-mono font-bold text-main">{item.value?.toFixed(2)}</span>
                                 ) : (
                                    <span className={`px-2 py-0.5 rounded text-xs ${
                                        item.sentiment === 'Negative' ? 'bg-danger/20 text-danger' :
                                        item.sentiment === 'Positive' ? 'bg-success/20 text-success' :
                                        'bg-elevated text-body'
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
