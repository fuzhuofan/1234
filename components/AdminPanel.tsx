import React, { useState, useEffect } from 'react';
import { getAllUsers, deleteUser } from '../services/authService';
import { User } from '../types';

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  const refreshUsers = () => {
    setUsers(getAllUsers());
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm("确定要删除该用户吗？此操作不可恢复。")) {
      deleteUser(id);
      refreshUsers();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">用户管理 (Admin)</h2>
          <p className="text-slate-500">管理系统注册用户及权限分配</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium border border-blue-100">
          <i className="fa-solid fa-users mr-2"></i> 总用户数: {users.length}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-6 py-4 font-semibold">用户ID</th>
              <th className="px-6 py-4 font-semibold">用户名</th>
              <th className="px-6 py-4 font-semibold">邮箱</th>
              <th className="px-6 py-4 font-semibold">角色</th>
              <th className="px-6 py-4 font-semibold">注册时间</th>
              <th className="px-6 py-4 font-semibold text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-slate-400">{user.id}</td>
                <td className="px-6 py-4">
                   <div className="flex items-center gap-2">
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                       {user.username.substring(0,2)}
                     </div>
                     <span className="font-medium text-slate-700">{user.username}</span>
                   </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{user.email || '-'}</td>
                <td className="px-6 py-4">
                  {user.role === 'admin' ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                      管理员
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                      普通用户
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium hover:bg-red-50 px-3 py-1 rounded transition-colors"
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
  );
};

export default AdminPanel;
