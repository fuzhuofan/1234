import React, { useState } from 'react';
import { SystemConfig } from '../types';

interface SettingsProps {
  config: SystemConfig;
  onSave: (config: SystemConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ config, onSave }) => {
  const [formData, setFormData] = useState<SystemConfig>(config);
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setIsSaved(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="h-full animate-fade-in overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">系统配置</h2>
          <p className="text-slate-500">配置 AI 模型接口参数 (SiliconFlow / OpenAI Compatible)</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                API Key <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="apiKey"
                value={formData.apiKey}
                onChange={handleChange}
                placeholder="sk-..."
                className="w-full p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-mono text-sm"
                required
              />
              <p className="text-xs text-gray-400 mt-1">
                您的密钥仅存储在本地浏览器内存中，刷新页面后需重新输入。
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Base URL
              </label>
              <input
                type="text"
                name="baseUrl"
                value={formData.baseUrl}
                onChange={handleChange}
                placeholder="https://api.siliconflow.cn/v1"
                className="w-full p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Model Name
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="deepseek-ai/DeepSeek-V2.5"
                className="w-full p-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all font-mono text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">
                推荐使用 DeepSeek-V2.5 或 Qwen-2.5-72B-Instruct 以获得最佳中文金融分析效果。
              </p>
            </div>

            <div className="pt-4 flex items-center justify-between">
               <div className="flex items-center text-sm text-gray-500">
                  <i className="fa-solid fa-shield-halved mr-2"></i>
                  <span>数据传输已加密</span>
               </div>
               <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-8 rounded-lg shadow-lg shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-2"
              >
                {isSaved ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-save"></i>}
                {isSaved ? '已保存配置' : '保存配置'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 text-sm text-blue-800">
          <h4 className="font-bold mb-2"><i className="fa-solid fa-circle-info mr-1"></i> 关于硅基流动 (SiliconFlow)</h4>
          <p className="leading-relaxed opacity-90">
            本系统支持接入硅基流动 API 以获取高性能的大模型服务。请确保您的账号有足够的 Tokens 余额。
            默认 Base URL 为: <code className="bg-blue-100 px-1 rounded">https://api.siliconflow.cn/v1</code>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;