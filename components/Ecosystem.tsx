import React from 'react';

const Ecosystem: React.FC = () => {
  return (
    <div className="h-full w-full bg-base overflow-y-auto p-8 animate-fade-in flex flex-col items-center">
      <div className="max-w-6xl w-full space-y-12 pb-12">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2">
            <i className="fa-solid fa-link text-3xl text-primary"></i>
          </div>
          <h1 className="text-4xl font-bold text-main tracking-tight">三方串联逻辑及服务收益计划</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto">
            灵嗅智眸作为中间枢纽，把“群众-银行-公安”从各自为战，变成事前预警、事中阻断、事后协同的统一防线。
          </p>
        </div>

        {/* Section 1: Tripartite Logic */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <i className="fa-solid fa-shield-halved text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-main">总逻辑：三位一体反诈闭环</h2>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-4 py-6">
            <div className="bg-surface border border-border px-8 py-4 rounded-full shadow-md font-bold text-lg text-main flex items-center gap-3">
              <i className="fa-solid fa-users text-blue-500"></i> 民众防骗
            </div>
            <i className="fa-solid fa-arrows-left-right text-muted text-2xl animate-pulse"></i>
            <div className="bg-surface border border-primary/50 px-8 py-4 rounded-full shadow-lg shadow-primary/10 font-bold text-lg text-primary flex items-center gap-3">
              <i className="fa-solid fa-building-columns"></i> 银行拦截
            </div>
            <i className="fa-solid fa-arrows-left-right text-muted text-2xl animate-pulse"></i>
            <div className="bg-surface border border-border px-8 py-4 rounded-full shadow-md font-bold text-lg text-main flex items-center gap-3">
              <i className="fa-solid fa-building-shield text-red-500"></i> 公安止付
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* C-End */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <i className="fa-solid fa-user text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">面向民众 (C端)</h3>
                  <p className="text-xs text-muted">防骗与资金保护</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-blue-500 mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-handshake-angle"></i> 我们提供的服务
                  </h4>
                  <ul className="space-y-2 text-sm text-body">
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>转账/支付前银行端强制风险提醒（柜面/手机银行弹窗）</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>可疑收款方、诈骗话术、涉诈账户自动识别</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>精准风控，减少无辜冻卡，不影响正常经营与生活</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>被骗后快速止付通道，提高资金追回概率</li>
                  </ul>
                </div>
                <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10">
                  <h4 className="text-sm font-bold text-main mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-gift text-blue-500"></i> 带来的好处
                  </h4>
                  <ul className="space-y-1.5 text-xs text-muted">
                    <li>• 钱转不出去，从源头防住诈骗</li>
                    <li>• 不被乱冻卡、不被误伤、不用反复跑腿举证</li>
                    <li>• 不用自己装APP、不用记知识点，银行帮你把关</li>
                    <li>• 财产安全更有保障，生活更安心</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* B-End */}
            <div className="bg-surface border border-primary/30 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow group relative overflow-hidden ring-1 ring-primary/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
              <div className="absolute -top-3 -right-3 bg-primary text-white text-[10px] font-bold px-3 py-1.5 rounded-bl-lg shadow-md transform rotate-12">核心枢纽</div>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <i className="fa-solid fa-building-columns text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">面向银行 (B端)</h3>
                  <p className="text-xs text-muted">合规与风险拦截</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-primary mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-handshake-angle"></i> 我们提供的服务
                  </h4>
                  <ul className="space-y-2 text-sm text-body">
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>轻量化反诈监测（不侵入核心系统）</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>涉诈交易、风险舆情、异常客户实时预警</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>警银协同工单，可疑线索一键推送公安</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>反诈合规报表自动生成，留痕免责</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>协助申报数字化补贴，成本直降50%</li>
                  </ul>
                </div>
                <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                  <h4 className="text-sm font-bold text-main mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-gift text-primary"></i> 带来的好处
                  </h4>
                  <ul className="space-y-1.5 text-xs text-muted">
                    <li>• 低成本完成监管反诈KPI</li>
                    <li>• 流程留痕，不担责、不甩锅、合规免责</li>
                    <li>• 减少涉诈资金流出，降低声誉风险与投诉</li>
                    <li>• 科技投入少、上线快、不增加额外负担</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* G-End */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                  <i className="fa-solid fa-building-shield text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-main">面向公安/监管 (G端)</h3>
                  <p className="text-xs text-muted">治理与高效协查</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-red-500 mb-3 flex items-center gap-2">
                    <i className="fa-solid fa-handshake-angle"></i> 我们提供的服务
                  </h4>
                  <ul className="space-y-2 text-sm text-body">
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>银行前端风险线索实时推送</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>标准化止付/冻结/解冻闭环流程</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>县域诈骗热力图、风险态势一屏统览</li>
                    <li className="flex items-start gap-2"><i className="fa-solid fa-check text-success mt-1 text-xs"></i>跨区域、跨银行协查快速通道</li>
                  </ul>
                </div>
                <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10">
                  <h4 className="text-sm font-bold text-main mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-gift text-red-500"></i> 带来的好处
                  </h4>
                  <ul className="space-y-1.5 text-xs text-muted">
                    <li>• 从事后追查变事前预防，发案率下降</li>
                    <li>• 协查效率提升10倍以上，警力成本大减</li>
                    <li>• 社会治理成效可量化、可展示</li>
                    <li>• 县域金融风险看得见、管得住、控得牢</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Competitive Advantage */}
        <div className="space-y-8 pt-8">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <i className="fa-solid fa-trophy text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-main">与国家反诈APP/市面产品对比 (竞争优势)</h2>
          </div>

          <div className="bg-elevated/50 p-6 rounded-xl border border-border text-center">
            <p className="text-xl font-bold text-main">
              核心结论：国家反诈APP管<span className="text-primary mx-1">“人”</span>，我们管<span className="text-danger mx-1">“钱”</span>；APP做<span className="text-warning mx-1">提醒</span>，我们做<span className="text-success mx-1">拦截</span>。
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface">
                  <th className="p-4 border-b border-border font-bold text-muted w-1/5">对比维度</th>
                  <th className="p-4 border-b border-border font-bold text-main w-1/4">国家反诈中心APP</th>
                  <th className="p-4 border-b border-border font-bold text-main w-1/4">市面反诈/风控产品</th>
                  <th className="p-4 border-b border-border font-bold text-primary bg-primary/5 w-1/4">灵嗅智眸</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">管控入口</td>
                  <td className="p-4 text-body">手机端（可卸载、可忽略）</td>
                  <td className="p-4 text-body">数据/名单/报表（不落地）</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">银行账户端（不可绕过）</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">核心能力</td>
                  <td className="p-4 text-body">来电/短信预警</td>
                  <td className="p-4 text-body">风险查询、统计分析</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">实时拦截+警银闭环</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">警银协同</td>
                  <td className="p-4 text-body">无</td>
                  <td className="p-4 text-body">弱，无标准化通道</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">强，自动推送、流程留痕</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">部署成本</td>
                  <td className="p-4 text-body">免费，但依赖用户安装</td>
                  <td className="p-4 text-body">高，百万级、重型部署</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">极低，2.5万起，轻量化</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">下沉能力</td>
                  <td className="p-4 text-body">全国覆盖，但银行不配合</td>
                  <td className="p-4 text-body">只服务大行，不下沉县域</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">专做县域农商行/村镇银行</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">功能叠加</td>
                  <td className="p-4 text-body">仅反诈</td>
                  <td className="p-4 text-body">仅风控/舆情</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">反诈+舆情+信贷风控三合一</td>
                </tr>
                <tr className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4 font-medium text-muted">银行意愿</td>
                  <td className="p-4 text-body">强制任务，被动配合</td>
                  <td className="p-4 text-body">太贵太难用，不愿买</td>
                  <td className="p-4 text-primary font-bold bg-primary/5">低成本、免担责、愿意用</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-6">
            <h3 className="text-xl font-bold text-main mb-6 text-center">我们的3个独家竞争优势</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-6 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 text-8xl text-primary/5 font-black">1</div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4 text-xl">
                  <i className="fa-solid fa-hand-holding-dollar"></i>
                </div>
                <h4 className="text-lg font-bold text-main mb-2">关口前置，拦在“出钱瞬间”</h4>
                <p className="text-sm text-muted leading-relaxed">
                  不装APP也能防，从银行账户直接拦截，真正做到防得住。
                </p>
              </div>

              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-6 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 text-8xl text-primary/5 font-black">2</div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4 text-xl">
                  <i className="fa-solid fa-handshake-simple"></i>
                </div>
                <h4 className="text-lg font-bold text-main mb-2">警银贯通，全国少见轻量化闭环</h4>
                <p className="text-sm text-muted leading-relaxed">
                  线索自动推送、处置留痕、责任清晰，解决银行不愿推、公安没法接的痛点。
                </p>
              </div>

              <div className="bg-gradient-to-br from-surface to-elevated border border-border p-6 rounded-2xl shadow-md relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 text-8xl text-primary/5 font-black">3</div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4 text-xl">
                  <i className="fa-solid fa-bolt"></i>
                </div>
                <h4 className="text-lg font-bold text-main mb-2">县域普惠，用得起、进得去、落地快</h4>
                <p className="text-sm text-muted leading-relaxed">
                  不侵入核心系统、价格仅为行业1/10，中小银行真能用、用得起、用得动。
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Ecosystem;
