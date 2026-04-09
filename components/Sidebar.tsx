import React from 'react';
import { AppView, User } from '../types';
import { logoutUser } from '../services/authService';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  user: User | null;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, user, onLogout }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: '主体风险总览', icon: 'fa-table-columns' }, // Was Dashboard
    { id: AppView.ANALYSIS, label: '画像构建引擎', icon: 'fa-id-card-clip' }, // Was Analysis
    { id: AppView.ALERTS, label: '风险预警中心', icon: 'fa-bell' },
    { id: AppView.SYSTEM_FLOW, label: '风险传导全景', icon: 'fa-project-diagram' },
    { id: AppView.DATA_SOURCE, label: '多维数据接入', icon: 'fa-network-wired' },
    { id: AppView.IMPORT_EXPORT, label: '数据中心', icon: 'fa-database' },
    { id: AppView.ECOSYSTEM, label: '三位一体反诈闭环', icon: 'fa-link' },
    { id: AppView.SETTINGS, label: '系统配置', icon: 'fa-gears' },
  ];

  const handleLogout = () => {
    logoutUser();
    onLogout();
  };

  return (
    <div className="w-64 bg-surface border-r border-border text-body flex flex-col h-full shadow-xl z-20 flex-shrink-0">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/30 text-white">
            <i className="fa-solid fa-shield-cat"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-main">灵嗅 Lingxiu</h1>
            <p className="text-[10px] text-muted uppercase tracking-tight">中小银行信贷与信誉双控系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-border">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 group ${
              currentView === item.id
                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                : 'text-muted hover:bg-elevated hover:text-main'
            }`}
          >
            <i className={`fa-solid ${item.icon} w-5 text-center transition-colors ${currentView === item.id ? 'text-white' : 'text-muted group-hover:text-main'}`}></i>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}

        {user?.role === 'admin' && (
           <>
             <div className="my-4 border-t border-border mx-2"></div>
             <p className="px-4 text-xs font-semibold text-muted uppercase tracking-wider mb-2">管理员专区</p>
             <button
               onClick={() => onChangeView(AppView.ADMIN)}
               className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 group ${
                 currentView === AppView.ADMIN
                   ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                   : 'text-muted hover:bg-elevated hover:text-main'
               }`}
             >
               <i className="fa-solid fa-users-gear w-5 text-center"></i>
               <span className="font-medium">系统用户管理</span>
             </button>
           </>
        )}
      </nav>

      <div className="p-4 border-t border-border bg-elevated/30">
         <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-indigo-500 flex items-center justify-center text-xs font-bold text-white uppercase shadow-md">
              {user?.username.substring(0, 2)}
            </div>
            <div className="flex-1 overflow-hidden">
               <div className="text-sm font-medium truncate text-main">{user?.username}</div>
               <div className="text-[10px] text-muted truncate">{user?.role === 'admin' ? '系统管理员' : '风控分析师'}</div>
            </div>
         </div>
         <button 
           onClick={handleLogout}
           className="w-full flex items-center justify-center gap-2 bg-elevated hover:bg-danger text-muted hover:text-white py-2 rounded-lg text-xs font-bold transition-all border border-border hover:border-danger"
         >
           <i className="fa-solid fa-right-from-bracket"></i> 退出登录
         </button>
      </div>
    </div>
  );
};

export default Sidebar;