import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import AnalysisEngine from './components/AnalysisEngine';
import AlertSystem from './components/AlertSystem';
import DataSourceConfig from './components/DataSourceConfig';
import Settings from './components/Settings';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import SystemFlow from './components/SystemFlow'; // Import the new component
import { ImportExport } from './components/ImportExport';
import Ecosystem from './components/Ecosystem';
import { AppView, SystemConfig, User, Theme } from './types';
import { getCurrentUser } from './services/authService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Default Configuration
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
    const savedTheme = localStorage.getItem('lingxiu_theme') as Theme;
    return {
      apiKey: '',
      baseUrl: 'https://api.openclaw.ai/v1',
      model: 'openclaw-v1',
      theme: savedTheme || 'dark' // Default to dark theme
    };
  });

  // Apply Theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', systemConfig.theme);
    localStorage.setItem('lingxiu_theme', systemConfig.theme);
  }, [systemConfig.theme]);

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
        return <Dashboard config={systemConfig} theme={systemConfig.theme} />;
      case AppView.SYSTEM_FLOW:
        return <SystemFlow />;
      case AppView.DATA_SOURCE:
        return <DataSourceConfig config={systemConfig} />;
      case AppView.ANALYSIS:
        return <AnalysisEngine config={systemConfig} />;
      case AppView.ALERTS:
        return <AlertSystem config={systemConfig} />;
      case AppView.SETTINGS:
        return <Settings config={systemConfig} onSave={setSystemConfig} />;
      case AppView.IMPORT_EXPORT:
        return <ImportExport username={user.username} onImportComplete={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.ECOSYSTEM:
        return <Ecosystem />;
      case AppView.ADMIN:
        return user.role === 'admin' ? <AdminPanel /> : <div className="p-8 text-danger">Access Denied</div>;
      default:
        return <Dashboard config={systemConfig} theme={systemConfig.theme} />;
    }
  };

  // If not logged in, render Login full screen
  if (!user) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-base font-sans overflow-hidden text-body">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-base">
        {/* Top Header */}
        <header className="bg-surface border-b border-border h-16 flex items-center justify-between px-8 shadow-sm z-10 shrink-0">
          <div className="flex items-center gap-4 text-muted">
             <i className="fa-solid fa-search"></i>
             <input type="text" placeholder="全局搜索风险事件、企业或监管政策..." className="bg-transparent outline-none w-96 text-sm text-main placeholder-muted" />
          </div>
          
          <div className="flex items-center gap-6">
             <button className="relative text-muted hover:text-primary transition-colors">
                <i className="fa-solid fa-bell text-lg"></i>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-danger rounded-full border-2 border-surface"></span>
             </button>
             <div className="flex items-center gap-3 pl-6 border-l border-border">
                <div className="text-right hidden md:block">
                   <div className="text-sm font-bold text-main">{user.username}</div>
                   <div className="text-xs text-muted capitalize">{user.role === 'admin' ? 'System Admin' : 'Risk Operator'}</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-indigo-600 flex items-center justify-center text-white font-bold shadow-md cursor-default">
                   {user.username.substring(0, 2).toUpperCase()}
                </div>
             </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8 relative scrollbar-thin scrollbar-thumb-border scrollbar-track-base">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;