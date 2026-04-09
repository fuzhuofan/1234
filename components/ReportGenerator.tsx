import React, { useState } from 'react';
import { EnterpriseData } from '../types';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

interface ReportGeneratorProps {
  enterprise: EnterpriseData;
  onClose: () => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ enterprise, onClose }) => {
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key not found");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `
请作为资深企业风险分析师，为以下企业撰写一份专业的风险评估报告。

企业基本信息：
- 企业名称: ${enterprise.name}
- 所属行业: ${enterprise.industry}
- 综合风险分: ${enterprise.riskScore}/100
- 风险等级: ${enterprise.riskLevel}
- 风险趋势: ${enterprise.riskTrend === 'Rising' ? '上升' : enterprise.riskTrend === 'Stable' ? '平稳' : '下降'}

风险五维指标 (满分100，分数越高风险越大)：
- 信贷风险: ${enterprise.creditRisk}
- 市场风险: ${enterprise.marketRisk}
- 运营风险: ${enterprise.operationalRisk}
- 合规风险: ${enterprise.complianceRisk}
- 信誉风险: ${enterprise.brandRisk || '未知'}

财务指标 (万元)：
- 营业收入: ${enterprise.revenue || '未知'}
- 净利润: ${enterprise.profit || '未知'}
- 总资产: ${enterprise.assets || '未知'}
- 总负债: ${enterprise.liabilities || '未知'}

要求：
1. 报告结构清晰，包含：执行摘要、基本信息分析、五维风险深度剖析（重点关注信贷与信誉双控）、财务健康度评估、综合处置建议。
2. 语言专业、客观、严谨，符合中小银行信贷与信誉双控风控报告标准。
3. 结合该企业的行业特征（${enterprise.industry}）和具体得分进行针对性分析，不要说空话。
4. 使用 Markdown 格式输出。
`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          temperature: 0.3,
        }
      });

      setReport(response.text || "抱歉，无法生成报告。");
    } catch (error) {
      console.error("Error generating report:", error);
      // Fallback to mock report if API fails
      setReport(`
# 风险评估报告: ${enterprise.name}

> **注意**: AI 服务连接失败，此为系统默认生成的简易报告。

## 1. 基本信息
- **行业**: ${enterprise.industry}
- **综合风险分**: ${enterprise.riskScore}
- **风险等级**: ${enterprise.riskLevel}
- **风险趋势**: ${enterprise.riskTrend === 'Rising' ? '上升' : enterprise.riskTrend === 'Stable' ? '平稳' : '下降'}

## 2. 风险维度分析
- **信贷风险**: ${enterprise.creditRisk}/100 - ${enterprise.creditRisk > 80 ? '极高风险，建议立即关注' : enterprise.creditRisk > 50 ? '中等风险，需持续监测' : '风险较低，情况良好'}
- **市场风险**: ${enterprise.marketRisk}/100 - 受宏观经济和行业周期影响${enterprise.marketRisk > 70 ? '显著' : '一般'}。
- **运营风险**: ${enterprise.operationalRisk}/100 - 内部管理和供应链稳定性${enterprise.operationalRisk > 60 ? '存在隐患' : '表现正常'}。
- **合规风险**: ${enterprise.complianceRisk}/100 - 法律法规遵从度${enterprise.complianceRisk > 50 ? '有待提升' : '较高'}。
- **信誉风险**: ${enterprise.brandRisk || 0}/100 - 舆情及品牌声誉${(enterprise.brandRisk || 0) > 60 ? '存在较大负面隐患' : '表现平稳'}。

## 3. 综合评价与建议
鉴于该企业当前的风险得分为 **${enterprise.riskScore}**，属于 **${enterprise.riskLevel}** 风险级别。
${enterprise.riskLevel === 'High' ? '强烈建议采取风险缓释措施，包括但不限于要求增加担保、提前收回部分贷款或暂停新增授信。' : 
  enterprise.riskLevel === 'Medium' ? '建议将其列入重点观察名单，增加贷后检查频率，密切关注其现金流变化。' : 
  '目前风险处于可控范围内，建议维持现有信贷政策，定期进行常规复查。'}
      `.trim());
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([report], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${enterprise.name}_风险评估报告.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-base w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-border">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-surface">
          <h2 className="text-xl font-bold text-main flex items-center gap-2">
            <i className="fa-solid fa-file-contract text-primary"></i>
            智能报告生成
          </h2>
          <button onClick={onClose} className="text-muted hover:text-main transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          {!report && !generating && (
            <div className="text-center py-12">
              <i className="fa-solid fa-robot text-5xl text-muted mb-4"></i>
              <h3 className="text-lg font-bold text-main mb-2">生成《{enterprise.name}》风险评估报告</h3>
              <p className="text-sm text-muted mb-6">系统将基于最新的多维风险数据，利用 AI 自动生成深度的评估报告。</p>
              <button 
                onClick={handleGenerate}
                className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-lg font-bold transition-all shadow-lg flex items-center gap-2 mx-auto"
              >
                <i className="fa-solid fa-wand-magic-sparkles"></i>
                一键生成报告
              </button>
            </div>
          )}

          {generating && (
            <div className="text-center py-16">
              <i className="fa-solid fa-circle-notch fa-spin text-4xl text-primary mb-4"></i>
              <p className="text-main font-medium">AI 正在深度分析各项风险指标并撰写报告...</p>
              <p className="text-xs text-muted mt-2">预计需要 5-10 秒，请稍候</p>
            </div>
          )}

          {report && (
            <div className="space-y-4">
              <div className="bg-surface border border-border rounded-xl p-6 text-sm overflow-y-auto max-h-[60vh]">
                <div className="markdown-body">
                  <Markdown>{report}</Markdown>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={onClose}
                  className="bg-surface border border-border hover:bg-elevated text-body px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                >
                  关闭
                </button>
                <button 
                  onClick={handleDownload}
                  className="bg-success hover:bg-success-hover text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 shadow-md"
                >
                  <i className="fa-solid fa-download"></i>
                  下载 Markdown
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
