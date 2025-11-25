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
    { id: AppView.DASHBOARD, label: '风险驾驶舱', icon: 'fa-chart-line' },
    { id: AppView.DATA_SOURCE, label: '数据源配置', icon: 'fa-network-wired' },
    { id: AppView.ANALYSIS, label: '智能研判引擎', icon: 'fa-brain' },
    { id: AppView.ALERTS, label: '实时预警系统', icon: 'fa-bell' },
    { id: AppView.SETTINGS, label: '系统配置', icon: 'fa-cogs' },
  ];

  const handleLogout = () => {
    logoutUser();
    onLogout();
  };

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-xl z-20 flex-shrink-0">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/50">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide">灵嗅 Lingxiu</h1>
            <p className="text-xs text-slate-400">金融舆情监测系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 group ${
              currentView === item.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <i className={`fa-solid ${item.icon} w-5 text-center transition-colors ${currentView === item.id ? 'text-white' : 'text-slate-500 group-hover:text-white'}`}></i>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}

        {user?.role === 'admin' && (
           <>
             <div className="my-4 border-t border-slate-800 mx-2"></div>
             <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">管理员专区</p>
             <button
               onClick={() => onChangeView(AppView.ADMIN)}
               className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 group ${
                 currentView === AppView.ADMIN
                   ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50'
                   : 'text-slate-400 hover:bg-slate-800 hover:text-white'
               }`}
             >
               <i className="fa-solid fa-users-gear w-5 text-center"></i>
               <span className="font-medium">用户管理</span>
             </button>
           </>
        )}
      </nav>

      <div className="p-4 border-t border-slate-700 bg-slate-800/50">
         <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-xs font-bold text-white uppercase">
              {user?.username.substring(0, 2)}
            </div>
            <div className="flex-1 overflow-hidden">
               <div className="text-sm font-medium truncate">{user?.username}</div>
               <div className="text-[10px] text-slate-400 truncate">{user?.role === 'admin' ? 'System Administrator' : 'Risk Analyst'}</div>
            </div>
         </div>
         <button 
           onClick={handleLogout}
           className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-red-600/80 text-slate-300 hover:text-white py-2 rounded-lg text-xs font-bold transition-all"
         >
           <i className="fa-solid fa-right-from-bracket"></i> 退出登录
         </button>
      </div>
    </div>
  );
};

export default Sidebar;
