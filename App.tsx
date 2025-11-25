import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AnalysisEngine from './components/AnalysisEngine';
import AlertSystem from './components/AlertSystem';
import DataSourceConfig from './components/DataSourceConfig';
import Settings from './components/Settings';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import { AppView, SystemConfig, User } from './types';
import { getCurrentUser } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Default Configuration
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    apiKey: '',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'deepseek-ai/DeepSeek-V2.5'
  });

  useEffect(() => {
    // Check for existing session
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView(AppView.LOGIN);
  };

  // View Routing Logic
  const renderView = () => {
    if (!user) return <Login onLoginSuccess={handleLogin} />;

    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard config={systemConfig} />;
      case AppView.DATA_SOURCE:
        return <DataSourceConfig config={systemConfig} />;
      case AppView.ANALYSIS:
        return <AnalysisEngine config={systemConfig} />;
      case AppView.ALERTS:
        return <AlertSystem config={systemConfig} />;
      case AppView.SETTINGS:
        return <Settings config={systemConfig} onSave={setSystemConfig} />;
      case AppView.ADMIN:
        return user.role === 'admin' ? <AdminPanel /> : <div className="p-8 text-red-500">Access Denied</div>;
      default:
        return <Dashboard config={systemConfig} />;
    }
  };

  // If not logged in, render Login full screen
  if (!user) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 shadow-sm z-10 shrink-0">
          <div className="flex items-center gap-4 text-slate-400">
             <i className="fa-solid fa-search"></i>
             <input type="text" placeholder="全局搜索风险事件、企业或监管政策..." className="bg-transparent outline-none w-96 text-sm text-slate-700" />
          </div>
          
          <div className="flex items-center gap-6">
             <button className="relative text-slate-500 hover:text-blue-600 transition-colors">
                <i className="fa-solid fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
             </button>
             <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                <div className="text-right hidden md:block">
                   <div className="text-sm font-bold text-slate-700">{user.username}</div>
                   <div className="text-xs text-slate-400 capitalize">{user.role === 'admin' ? 'System Admin' : 'Risk Operator'}</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md cursor-default">
                   {user.username.substring(0, 2).toUpperCase()}
                </div>
             </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8 relative">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
