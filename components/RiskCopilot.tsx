import React, { useState, useRef, useEffect } from 'react';
import { EnterpriseData } from '../types';
import Markdown from 'react-markdown';
import { GoogleGenAI } from '@google/genai';

interface RiskCopilotProps {
  enterprises: EnterpriseData[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const RiskCopilot: React.FC<RiskCopilotProps> = ({ enterprises }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: '您好，我是灵嗅 Risk Copilot。您可以问我：“哪些房地产企业信贷风险最高？”或“帮我总结当前的信誉风险敞口。”' }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API Key not found");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Prepare context data (limit to avoid token limits, just send essential info)
      const contextData = enterprises.map(e => ({
        name: e.name,
        industry: e.industry,
        score: e.riskScore,
        level: e.riskLevel,
        trend: e.riskTrend
      }));

      const systemInstruction = `你是一个专业的企业风险管理助手 (Risk Copilot)。
你的任务是根据提供的企业风险数据回答用户的问题。
请使用专业、简洁、客观的语言。
如果用户问的问题与提供的数据无关，请礼貌地拒绝回答，并说明你只能回答与当前监控企业风险相关的问题。
你可以使用 Markdown 格式来美化你的回答（例如加粗、列表等）。

当前监控的企业数据摘要如下（JSON格式）：
${JSON.stringify(contextData)}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg.content,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2,
        }
      });

      const aiResponseText = response.text || "抱歉，我无法生成回答。";
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: aiResponseText }]);

    } catch (error) {
      console.error("Error calling Gemini API:", error);
      
      // Fallback to heuristic if API fails
      let response = '抱歉，连接 AI 服务失败。我将使用本地规则为您解答。';
      const query = userMsg.content.toLowerCase();

      if (query.includes('房地产') && query.includes('高风险')) {
        const realEstate = enterprises.filter(e => e.industry === '房地产' && e.riskLevel === 'High');
        response += `\n\n当前共有 **${realEstate.length}** 家房地产企业处于高风险状态。建议重点关注：${realEstate.slice(0, 3).map(e => e.name).join('、')}等。`;
      } else if (query.includes('总结') || query.includes('敞口')) {
        const highRisk = enterprises.filter(e => e.riskLevel === 'High').length;
        const avgScore = Math.round(enterprises.reduce((acc, e) => acc + e.riskScore, 0) / (enterprises.length || 1));
        response += `\n\n当前监控池共 **${enterprises.length}** 家企业，平均风险分为 **${avgScore}**。其中高风险企业 **${highRisk}** 家，整体风险处于可控区间。`;
      } else if (query.includes('科技') || query.includes('互联网')) {
        const tech = enterprises.filter(e => e.industry === '科技' || e.industry === '互联网');
        const rising = tech.filter(e => e.riskTrend === 'Rising').length;
        response += `\n\n科技与互联网板块共监控 **${tech.length}** 家企业，其中有 **${rising}** 家近期风险呈上升趋势，主要受合规与市场波动影响。`;
      } else {
        response += `\n\n根据当前数据，系统监控了 ${enterprises.length} 家企业。如果您想了解特定行业或高风险名单，请告诉我。`;
      }

      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-hover text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 z-50"
      >
        <i className={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-robot'} text-2xl`}></i>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 md:w-96 h-[500px] bg-base border border-border rounded-2xl shadow-2xl flex flex-col z-50 animate-slide-up overflow-hidden">
          {/* Header */}
          <div className="bg-surface px-4 py-3 border-b border-border flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <i className="fa-solid fa-robot"></i>
            </div>
            <div>
              <h3 className="text-sm font-bold text-main">Risk Copilot</h3>
              <p className="text-[10px] text-success flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success"></span> Online
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-border">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white rounded-tr-none' 
                    : 'bg-surface border border-border text-body rounded-tl-none'
                }`}>
                  <div className="markdown-body">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-surface border border-border rounded-2xl rounded-tl-none px-4 py-3 flex gap-1">
                  <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-surface border-t border-border">
            <div className="relative flex items-center">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="询问风险数据..." 
                className="w-full bg-base border border-border rounded-full pl-4 pr-10 py-2 text-sm text-main focus:outline-none focus:border-primary"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 w-8 h-8 flex items-center justify-center text-primary hover:text-primary-hover disabled:opacity-50 transition-colors"
              >
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
