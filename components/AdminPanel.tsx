import React, { useState, useEffect } from 'react';
import { getAllUsers, deleteUser } from '../services/authService';
import { User } from '../types';

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>(() => getAllUsers());

  const refreshUsers = () => {
    // getAllUsers now returns users without passwords, safe for display
    setUsers(getAllUsers());
  };

  const handleDelete = (id: string) => {
    if (window.confirm("确定要删除该用户吗？此操作不可恢复。")) {
      deleteUser(id);
      refreshUsers();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-main">用户管理 (Admin Database)</h2>
          <p className="text-muted">管理系统注册用户及权限分配 (Persistence: LocalStorage)</p>
        </div>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-medium border border-primary/20 shadow-sm">
          <i className="fa-solid fa-database mr-2"></i> 总注册用户: {users.length}
        </div>
      </div>

      <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden flex-1 flex flex-col">
        <div className="overflow-auto">
            <table className="w-full text-left">
            <thead className="bg-elevated border-b border-border text-muted text-xs uppercase sticky top-0 z-10">
                <tr>
                <th className="px-6 py-4 font-semibold">用户ID (UUID)</th>
                <th className="px-6 py-4 font-semibold">用户名</th>
                <th className="px-6 py-4 font-semibold">加密存储状态</th>
                <th className="px-6 py-4 font-semibold">邮箱</th>
                <th className="px-6 py-4 font-semibold">角色</th>
                <th className="px-6 py-4 font-semibold">注册时间</th>
                <th className="px-6 py-4 font-semibold text-right">操作</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border text-body">
                {users.map((user) => (
                <tr key={user.id} className="hover:bg-elevated transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted">{user.id}</td>
                    <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-base flex items-center justify-center text-muted font-bold text-xs uppercase border border-border">
                        {user.username.substring(0,2)}
                        </div>
                        <span className="font-medium text-main">{user.username}</span>
                    </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-900/20 text-green-400 border border-green-500/20 font-mono">
                          <i className="fa-solid fa-lock mr-1"></i> SHA-256 Hashed
                       </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-body">{user.email || '-'}</td>
                    <td className="px-6 py-4">
                    {user.role === 'admin' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-900/30 text-purple-400 border border-purple-500/30">
                        管理员
                        </span>
                    ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-elevated text-body border border-border">
                        普通用户
                        </span>
                    )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted">
                    {new Date(user.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                    {user.role !== 'admin' && (
                        <button
                        onClick={() => handleDelete(user.id)}
                        className="text-danger hover:text-red-400 text-sm font-medium hover:bg-danger/10 px-3 py-1 rounded transition-colors"
                        >
                        <i className="fa-solid fa-trash-can mr-1"></i> 删除
                        </button>
                    )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;