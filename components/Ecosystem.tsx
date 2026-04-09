import React from 'react';

const Ecosystem: React.FC = () => {
  return (
    <div className="h-full w-full bg-base overflow-y-auto p-8 animate-fade-in flex flex-col items-center">
      <div className="max-w-6xl w-full space-y-12 pb-12">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2">
            <i className="fa-solid fa-layer-group text-3xl text-primary"></i>
          </div>
          <h1 className="text-4xl font-bold text-main tracking-tight">灵嗅智眸 V1.1：三位一体反诈与舆情风控闭环</h1>
          <p className="text-lg text-muted max-w-3xl mx-auto leading-relaxed">
            以银行账户端为枢纽，实现“民众防骗 ↔ 银行拦截 ↔ 公安止付”三位一体反诈闭环，同时完全保留并强化原中小银行信用舆论监测核心功能，形成<strong className="text-primary">“反诈 + 信用舆论监测 + 信贷风控”</strong>三合一轻量化平台。
          </p>
        </div>

        {/* Section 1: System Logic */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <i className="fa-solid fa-network-wired text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-main">系统总体逻辑 (双闭环架构)</h2>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-8 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-full -z-10"></div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Anti-Fraud Loop */}
              <div>
                <h3 className="text-lg font-bold text-main mb-6 flex items-center gap-2">
                  <i className="fa-solid fa-shield-halved text-blue-500"></i> 三位一体反诈闭环
                </h3>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-base bg-blue-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-base p-4 rounded-xl border border-border shadow-sm">
                      <div className="font-bold text-main">民众 (C端)</div>
                      <div className="text-xs text-muted mt-1">银行账户端实时风险判断 → 拦截/提醒</div>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-base bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <i className="fa-solid fa-building-columns"></i>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-primary/5 p-4 rounded-xl border border-primary/20 shadow-sm">
                      <div className="font-bold text-primary">银行 (B端)</div>
                      <div className="text-xs text-muted mt-1">自动生成工单 → 一键推送公安</div>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-base bg-red-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <i className="fa-solid fa-building-shield"></i>
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-base p-4 rounded-xl border border-border shadow-sm">
                      <div className="font-bold text-main">公安 (G端)</div>
                      <div className="text-xs text-muted mt-1">标准化止付/解冻 ← 实时线索 + 热力图</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Public Opinion Loop */}
              <div>
                <h3 className="text-lg font-bold text-main mb-6 flex items-center gap-2">
                  <i className="fa-solid fa-bullhorn text-orange-500"></i> 舆论监测独立闭环
                </h3>
                <div className="bg-elevated rounded-xl p-6 border border-border h-full flex flex-col justify-center space-y-6 relative">
                  <div className="absolute right-4 top-4 text-4xl text-orange-500/10"><i className="fa-solid fa-rotate"></i></div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-500 shrink-0"><i className="fa-solid fa-globe"></i></div>
                    <div>
                      <div className="font-bold text-main text-sm">1. 外部舆情源抓取</div>
                      <div className="text-xs text-muted">微信、微博、抖音、论坛、地方贴吧等</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-500 shrink-0"><i className="fa-solid fa-brain"></i></div>
                    <div>
                      <div className="font-bold text-main text-sm">2. AI 分析与打分</div>
                      <div className="text-xs text-muted">信用风险打分 → 挤兑风险评估</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0"><i className="fa-solid fa-bolt"></i></div>
                    <div>
                      <div className="font-bold text-main text-sm">3. 预警与智能建议</div>
                      <div className="text-xs text-muted">推送银行工作人员 + 智能处置建议</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center text-success shrink-0"><i className="fa-solid fa-check-double"></i></div>
                    <div>
                      <div className="font-bold text-main text-sm">4. 处置反馈留痕</div>
                      <div className="text-xs text-muted">工作人员标记状态，系统自动生成报告</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Three Ends Features */}
        <div className="space-y-8 pt-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-green-500/20">
              <i className="fa-solid fa-cubes text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-main">三端功能详解</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* C-End */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <i className="fa-solid fa-user text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">C端 (民众)</h3>
                  <p className="text-xs text-muted">银行端强制服务 (无感)</p>
                </div>
              </div>
              <ul className="space-y-3 text-sm text-body flex-1">
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-blue-500 mt-1"></i>转账/支付前强制弹窗风险提醒</li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-blue-500 mt-1"></i>可疑收款方、诈骗话术、涉诈账户自动识别</li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-blue-500 mt-1"></i>精准风控，误伤率 &lt; 0.5%</li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-blue-500 mt-1"></i>被骗后“一键止付”通道</li>
              </ul>
            </div>

            {/* B-End */}
            <div className="bg-surface border border-primary/40 rounded-2xl p-6 shadow-xl flex flex-col ring-1 ring-primary/20 relative overflow-hidden lg:scale-105 z-10">
              <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">核心强化</div>
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <i className="fa-solid fa-building-columns text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">B端 (银行)</h3>
                  <p className="text-xs text-muted">轻量化SaaS平台</p>
                </div>
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div>
                  <div className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">反诈与风控基础</div>
                  <ul className="space-y-2 text-sm text-body">
                    <li className="flex items-start gap-2"><i className="fa-solid fa-circle-dot text-primary text-[8px] mt-1.5"></i>实时交易监测引擎 (API/报文旁路)</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-circle-dot text-primary text-[8px] mt-1.5"></i>警银协同工单一键推送公安</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-circle-dot text-primary text-[8px] mt-1.5"></i>反诈合规报表自动生成</li>
                  </ul>
                </div>
                
                <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
                  <div className="text-xs font-bold text-orange-500 mb-2 uppercase tracking-wider flex items-center gap-1">
                    <i className="fa-solid fa-fire"></i> 信用舆论监测专模块 (升级)
                  </div>
                  <ul className="space-y-2 text-xs text-body">
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">24h抓取:</strong> 支持县域本地化关键词 (如“挤兑”“跑路”)</li>
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">智能分类:</strong> 负面舆情、谣言传播、客户投诉、流动性担忧</li>
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">挤兑评估:</strong> 结合交易、存款波动、舆情热度输出风险分</li>
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">30秒预警:</strong> 风险分≥70时，推送APP/OA/短信</li>
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">AI建议:</strong> 自动生成处置建议 (如发布通稿、备足现金等)</li>
                    <li className="flex items-start gap-2"><strong className="text-main shrink-0">闭环追踪:</strong> 标记处理状态，自动生成报告留痕</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* G-End */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg flex flex-col">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                  <i className="fa-solid fa-building-shield text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">G端 (公安/监管)</h3>
                  <p className="text-xs text-muted">指挥调度大屏</p>
                </div>
              </div>
              <ul className="space-y-3 text-sm text-body flex-1">
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-red-500 mt-1"></i>银行前端风险线索实时推送</li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-red-500 mt-1"></i>止付/冻结/解冻闭环</li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-red-500 mt-1"></i>县域诈骗热力图</li>
                <li className="flex items-start gap-2 bg-red-500/5 p-2 rounded border border-red-500/10"><i className="fa-solid fa-fire text-orange-500 mt-1"></i><span className="font-medium text-main">新增信用舆情热力图 (叠加显示挤兑风险区域)</span></li>
                <li className="flex items-start gap-2"><i className="fa-solid fa-check text-red-500 mt-1"></i>跨区域协查通道 (含舆情谣言打击)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Section 3: Non-Functional Requirements */}
        <div className="space-y-6 pt-4">
          <h3 className="text-xl font-bold text-main flex items-center gap-2">
            <i className="fa-solid fa-sliders text-purple-500"></i> 系统级保障 (非功能性需求)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-surface border border-border p-4 rounded-xl">
              <div className="text-purple-500 mb-2"><i className="fa-solid fa-gauge-high text-xl"></i></div>
              <div className="font-bold text-main text-sm mb-1">极致性能</div>
              <div className="text-xs text-muted">交易判断 &lt; 200ms<br/>舆情分析 &lt; 30s<br/>峰值 10万笔/秒</div>
            </div>
            <div className="bg-surface border border-border p-4 rounded-xl">
              <div className="text-purple-500 mb-2"><i className="fa-solid fa-lock text-xl"></i></div>
              <div className="font-bold text-main text-sm mb-1">安全合规</div>
              <div className="text-xs text-muted">等保三级认证<br/>数据脱敏存储<br/>符合反诈法及人行指引</div>
            </div>
            <div className="bg-surface border border-border p-4 rounded-xl">
              <div className="text-purple-500 mb-2"><i className="fa-solid fa-server text-xl"></i></div>
              <div className="font-bold text-main text-sm mb-1">高可用性</div>
              <div className="text-xs text-muted">99.9% SLA<br/>支持“低配模式”<br/>(仅本地关键词监测)</div>
            </div>
            <div className="bg-surface border border-border p-4 rounded-xl">
              <div className="text-purple-500 mb-2"><i className="fa-solid fa-puzzle-piece text-xl"></i></div>
              <div className="font-bold text-main text-sm mb-1">弹性扩展</div>
              <div className="text-xs text-muted">三合一微服务架构<br/>舆论模块可独立迭代<br/>平滑接入大模型</div>
            </div>
            <div className="bg-surface border border-border p-4 rounded-xl md:col-span-2">
              <div className="text-purple-500 mb-2"><i className="fa-solid fa-coins text-xl"></i></div>
              <div className="font-bold text-main text-sm mb-1">极致成本</div>
              <div className="text-xs text-muted">单家银行年运维成本行业 1/10 以内<br/>舆论监测不额外收费，2.5万元起轻量化部署</div>
            </div>
          </div>
        </div>

        {/* Section 4: Competitive Advantage */}
        <div className="space-y-8 pt-8">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <i className="fa-solid fa-trophy text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-main">与竞品对比及核心竞争优势</h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface">
                  <th className="p-4 border-b border-border font-bold text-muted w-1/5">对比维度</th>
                  <th className="p-4 border-b border-border font-bold text-main w-1/4">国家反诈中心APP</th>
                  <th className="p-4 border-b border-border font-bold text-main w-1/4">市面风控产品</th>
                  <th className="p-4 border-b border-border font-bold text-primary bg-primary/5 w-1/4">灵嗅智眸 (V1.1)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">管控入口</td>
                  <td className="p-4 text-body">手机端</td>
                  <td className="p-4 text-body">数据/报表</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">银行账户端 + 全网舆情</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">核心能力</td>
                  <td className="p-4 text-body">提醒</td>
                  <td className="p-4 text-body">查询分析</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">实时拦截 + 舆论监测 + 处置建议</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">挤兑风险防范</td>
                  <td className="p-4 text-body">无</td>
                  <td className="p-4 text-body">弱</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">强 (30秒预警 + AI建议)</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">部署成本</td>
                  <td className="p-4 text-body">免费但依赖安装</td>
                  <td className="p-4 text-body">百万级</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">2.5万起，轻量化</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">下沉能力</td>
                  <td className="p-4 text-body">全国但银行不配合</td>
                  <td className="p-4 text-body">大行为主</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">县域专精</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-6">
            <h3 className="text-xl font-bold text-main mb-6 text-center">四大独家竞争优势</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-5 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-2 -bottom-4 text-6xl text-primary/5 font-black">1</div>
                <h4 className="text-md font-bold text-main mb-2 flex items-center gap-2"><i className="fa-solid fa-hand-holding-dollar text-primary"></i> 关口前置</h4>
                <p className="text-xs text-muted leading-relaxed">银行账户端拦截，不装APP也能防，真正做到防得住。</p>
              </div>
              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-5 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-2 -bottom-4 text-6xl text-primary/5 font-black">2</div>
                <h4 className="text-md font-bold text-main mb-2 flex items-center gap-2"><i className="fa-solid fa-handshake-simple text-primary"></i> 警银贯通</h4>
                <p className="text-xs text-muted leading-relaxed">轻量化闭环，线索自动推送、处置留痕、责任清晰。</p>
              </div>
              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-5 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-2 -bottom-4 text-6xl text-primary/5 font-black">3</div>
                <h4 className="text-md font-bold text-main mb-2 flex items-center gap-2"><i className="fa-solid fa-bolt text-primary"></i> 县域普惠</h4>
                <p className="text-xs text-muted leading-relaxed">低成本快速落地，不侵入核心系统，中小银行用得起。</p>
              </div>
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/30 p-5 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-2 -bottom-4 text-6xl text-primary/10 font-black">4</div>
                <h4 className="text-md font-bold text-primary mb-2 flex items-center gap-2"><i className="fa-solid fa-shield-cat"></i> 舆论防护不降级</h4>
                <p className="text-xs text-main leading-relaxed">完整保留原信用舆论监测，新增挤兑风险AI预警+处置建议，防诈骗+防挤兑双保险。</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Development & Implementation */}
        <div className="space-y-6 pt-8 border-t border-border">
          <h2 className="text-2xl font-bold text-main flex items-center gap-3">
            <i className="fa-solid fa-code-branch text-blue-500"></i> 开发与实施要点
          </h2>
          <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-bold text-main mb-4 border-b border-border pb-2">技术架构与交付</h4>
                <ul className="space-y-3 text-sm text-body">
                  <li><strong className="text-main">技术架构：</strong>微服务 + 规则引擎 + 轻量AI (BERT类模型 + RAG知识库生成处置建议)</li>
                  <li><strong className="text-main">交付物：</strong>
                    <ul className="list-disc list-inside ml-4 mt-1 text-muted">
                      <li>SaaS后台 (含舆论专区)</li>
                      <li>银行前置SDK</li>
                      <li>工作人员移动端</li>
                      <li>处置建议模板库 & 运维手册</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-main mb-4 border-b border-border pb-2">实施路径</h4>
                <ul className="space-y-3 text-sm text-body">
                  <li>
                    <strong className="text-main">第一阶段 MVP (3个月)：</strong>
                    <div className="text-muted mt-1">反诈拦截 + 舆论监测保留 + 挤兑预警 + 处置建议</div>
                  </li>
                  <li>
                    <strong className="text-main">第二阶段：</strong>
                    <div className="text-muted mt-1">热力图融合、信贷风控叠加、舆论大模型优化</div>
                  </li>
                  <li>
                    <strong className="text-main">上线路径：</strong>
                    <div className="text-primary font-medium mt-1">试点1家农商行 (验证舆论+反诈双闭环) → 县域复制</div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Ecosystem;
