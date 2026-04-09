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
    setFormData({ ...formData, [e.target.name]: e.target.value } as SystemConfig);
    setIsSaved(false);
  };

  const toggleTheme = () => {
    const newTheme: 'dark' | 'light' = formData.theme === 'dark' ? 'light' : 'dark';
    const newConfig: SystemConfig = { ...formData, theme: newTheme };
    setFormData(newConfig);
    onSave(newConfig); // Immediate save for theme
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
          <h2 className="text-2xl font-bold text-main">系统配置</h2>
          <p className="text-muted">配置 AI 模型接口与界面外观</p>
        </div>

        {/* Theme Configuration */}
        <div className="bg-surface rounded-xl shadow-sm border border-border p-8">
          <h3 className="text-lg font-bold text-main mb-4">界面外观 (Appearance)</h3>
          <div className="flex items-center justify-between">
            <div>
               <p className="text-sm font-medium text-body">深色模式 (Dark Mode)</p>
               <p className="text-xs text-muted">切换系统整体配色方案</p>
            </div>
            <button 
              onClick={toggleTheme}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface ${formData.theme === 'dark' ? 'bg-primary' : 'bg-muted'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* API Configuration */}
        <div className="bg-surface rounded-xl shadow-sm border border-border p-8">
          <h3 className="text-lg font-bold text-main mb-6">API 模型配置</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-body mb-2">
                API Key <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                name="apiKey"
                value={formData.apiKey}
                onChange={handleChange}
                placeholder="sk-..."
                className="w-full p-3 rounded-lg border border-border bg-input text-main focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono text-sm"
                required
              />
              <p className="text-xs text-muted mt-1">
                您的密钥仅存储在本地浏览器内存中，刷新页面后需重新输入。
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-body mb-2">
                Base URL
              </label>
              <input
                type="text"
                name="baseUrl"
                value={formData.baseUrl}
                onChange={handleChange}
                placeholder="https://api.openclaw.ai/v1"
                className="w-full p-3 rounded-lg border border-border bg-input text-main focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-body mb-2">
                Model Name
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="openclaw-v1"
                className="w-full p-3 rounded-lg border border-border bg-input text-main focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono text-sm"
              />
              <p className="text-xs text-muted mt-1">
                推荐使用 OpenClaw 以获得最佳中文金融分析效果。
              </p>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-border mt-6">
               <div className="flex items-center text-sm text-muted">
                  <i className="fa-solid fa-shield-halved mr-2"></i>
                  <span>数据传输已加密</span>
               </div>
               <button
                type="submit"
                className="bg-primary hover:bg-primary-hover text-white font-bold py-2.5 px-8 rounded-lg shadow-lg shadow-primary/30 transition-all active:scale-95 flex items-center gap-2"
              >
                {isSaved ? <i className="fa-solid fa-check"></i> : <i className="fa-solid fa-save"></i>}
                {isSaved ? '已保存配置' : '保存配置'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-primary/5 rounded-xl p-6 border border-primary/10 text-sm text-body">
          <h4 className="font-bold mb-2 text-primary"><i className="fa-solid fa-circle-info mr-1"></i> 关于 OpenClaw</h4>
          <p className="leading-relaxed opacity-90">
            本系统支持接入 OpenClaw API 以获取高性能的大模型服务。请确保您的账号有足够的 Tokens 余额。
            默认 Base URL 为: <code className="bg-primary/10 px-1 rounded text-primary">https://api.openclaw.ai/v1</code>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;