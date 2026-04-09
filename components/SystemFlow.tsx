import React from 'react';

const SystemFlow: React.FC = () => {
  return (
    <div className="h-full w-full bg-base overflow-y-auto p-8 animate-fade-in flex flex-col items-center justify-center">
      <div className="max-w-6xl w-full">
         <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-main mb-2">系统运行逻辑全景图</h2>
            <p className="text-muted">全链路数据流向与业务处理机制展示</p>
         </div>

         {/* Flow Chart Container */}
         <div className="relative bg-surface border border-border rounded-2xl p-12 shadow-2xl min-h-[600px] flex items-center justify-between gap-8">
            
            {/* 1. Left: Data Sources */}
            <div className="flex flex-col gap-6 w-64 z-10">
               <div className="text-center font-bold text-lg text-primary mb-2">数据源采集层</div>
               {[
                 { name: '信贷风控数据', icon: 'fa-solid fa-file-invoice-dollar', count: '征信/工商/司法', color: 'text-blue-500' },
                 { name: '信誉风险数据', icon: 'fa-solid fa-bullhorn', count: '舆情/监管/储户', color: 'text-orange-500' },
                 { name: '企业经营数据', icon: 'fa-solid fa-chart-line', count: '财务/税务/海关', color: 'text-green-500' },
                 { name: '高管涉案信息', icon: 'fa-solid fa-user-shield', count: '法院/公安/纪委', color: 'text-red-500' },
               ].map((source, idx) => (
                 <div key={idx} className="bg-elevated border border-border p-4 rounded-xl shadow-md hover:scale-105 transition-transform cursor-pointer relative group">
                    <div className="flex items-center gap-3">
                       <i className={`${source.icon} ${source.color} text-2xl w-8 text-center`}></i>
                       <div>
                          <div className="font-bold text-main">{source.name}</div>
                          <div className="text-xs text-muted font-mono">{source.count}</div>
                       </div>
                    </div>
                    {/* Connector Dot */}
                    <div className="absolute top-1/2 -right-1.5 w-3 h-3 bg-primary rounded-full translate-x-1/2 group-hover:bg-white transition-colors"></div>
                 </div>
               ))}
            </div>

            {/* Arrow Group 1 */}
            <div className="flex-1 h-[400px] relative">
               <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Lines converging to crawler */}
                  <path d="M 0 50 C 50 50, 50 200, 100 200" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <path d="M 0 150 C 50 150, 50 200, 100 200" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <path d="M 0 250 C 50 250, 50 200, 100 200" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <path d="M 0 350 C 50 350, 50 200, 100 200" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" fill="#4A5568" />
                    </marker>
                  </defs>
               </svg>
            </div>

            {/* 2. Middle: Processing Center */}
            <div className="flex flex-col items-center gap-8 z-10">
               
               {/* Crawler Box */}
               <div className="bg-gradient-to-br from-slate-700 to-slate-800 p-6 rounded-xl border border-slate-600 shadow-xl w-48 text-center">
                  <div className="w-12 h-12 bg-slate-600 rounded-full flex items-center justify-center mx-auto mb-3 text-white">
                     <i className="fa-solid fa-database text-xl"></i>
                  </div>
                  <h3 className="font-bold text-white">数据接入层</h3>
                  <p className="text-xs text-slate-300 mt-1">清洗 / 去重 / 标准化</p>
               </div>

               {/* Arrow Down */}
               <div className="h-10 w-0.5 bg-slate-600 relative">
                  <div className="absolute bottom-0 -left-1.5 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-slate-600"></div>
               </div>

               {/* LLM Core Box */}
               <div className="bg-gradient-to-br from-primary to-indigo-700 p-8 rounded-2xl border border-primary/50 shadow-2xl w-64 text-center relative animate-pulse-slow">
                  <div className="absolute -top-3 -right-3 bg-warning text-white text-xs font-bold px-2 py-1 rounded shadow">AI Core</div>
                  <i className="fa-solid fa-brain text-4xl text-white mb-4"></i>
                  <h2 className="text-xl font-bold text-white mb-2">AI 风险识别层</h2>
                  <p className="text-xs text-blue-100">信贷风险识别 / 信誉风险识别</p>
               </div>

               {/* Arrow Up from Rules */}
               <div className="h-10 w-0.5 bg-slate-600 relative">
                  <div className="absolute top-0 -left-1.5 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-slate-600"></div>
               </div>

               {/* Rules Box */}
               <div className="bg-surface p-4 rounded-xl border border-dashed border-primary shadow-lg w-48 text-center">
                  <i className="fa-solid fa-scale-balanced text-primary mb-2"></i>
                  <h3 className="font-bold text-main">风控模型库</h3>
                  <p className="text-xs text-muted">信贷模型 / 信誉模型</p>
               </div>
            </div>

            {/* Arrow Group 2 (Output) */}
            <div className="flex-1 h-[400px] relative">
               <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Line from LLM to outputs */}
                  <path d="M 0 200 L 100 200" fill="none" stroke="#4A5568" strokeWidth="2" />
                  <path d="M 100 200 C 150 200, 150 100, 200 100" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <path d="M 100 200 C 150 200, 150 200, 200 200" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
                  <path d="M 100 200 C 150 200, 150 300, 200 300" fill="none" stroke="#4A5568" strokeWidth="2" markerEnd="url(#arrowhead)" />
               </svg>
            </div>

            {/* 3. Right: Application Layer */}
            <div className="flex flex-col gap-6 w-64 z-10">
               <div className="text-center font-bold text-lg text-success mb-2">应用服务层</div>
               
               <div className="bg-elevated border-l-4 border-l-primary p-4 rounded-r-xl shadow-md">
                  <div className="font-bold text-main mb-1">自动生成报告</div>
                  <p className="text-xs text-muted">生成信贷与信誉双控专报</p>
               </div>

               <div className="bg-elevated border-l-4 border-l-danger p-4 rounded-r-xl shadow-md">
                  <div className="font-bold text-main mb-1">实时风险预警</div>
                  <p className="text-xs text-muted">红色预警立即阻断</p>
               </div>

               <div className="bg-elevated border-l-4 border-l-warning p-4 rounded-r-xl shadow-md">
                  <div className="font-bold text-main mb-1">客户应用终端</div>
                  <div className="mt-2 flex gap-2">
                     <span className="bg-base px-2 py-1 rounded text-xs text-body border border-border">行长驾驶舱</span>
                     <span className="bg-base px-2 py-1 rounded text-xs text-body border border-border">信贷员</span>
                     <span className="bg-base px-2 py-1 rounded text-xs text-body border border-border">风控部</span>
                  </div>
               </div>
            </div>

         </div>
      </div>
    </div>
  );
};

export default SystemFlow;
