import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/authService';
import { User } from '../types';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegistering) {
        const success = await registerUser(username, password, email);
        if (success) {
          alert("注册成功！请登录。");
          setIsRegistering(false);
          setPassword('');
        } else {
          setError("用户名已存在");
        }
      } else {
        const user = await loginUser(username, password);
        if (user) {
          onLoginSuccess(user);
        } else {
          setError("用户名或密码错误 (默认管理员: admin / admin123)");
        }
      }
    } catch (err) {
      setError("系统错误，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl w-full max-w-md z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-500/40">
            <i className="fa-solid fa-shield-halved text-3xl text-white"></i>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wide">灵嗅 Lingxiu</h1>
          <p className="text-blue-200 text-sm mt-2">金融舆情监测与风险控制系统</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">用户名</label>
            <div className="relative">
              <i className="fa-solid fa-user absolute left-3 top-3.5 text-blue-300"></i>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                placeholder="请输入用户名"
              />
            </div>
          </div>

          {isRegistering && (
             <div>
                <label className="block text-sm font-medium text-blue-100 mb-1">电子邮箱</label>
                <div className="relative">
                  <i className="fa-solid fa-envelope absolute left-3 top-3.5 text-blue-300"></i>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
              </div>
          )}

          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1">密码</label>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-3 top-3.5 text-blue-300"></i>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm p-3 rounded-lg flex items-center">
              <i className="fa-solid fa-circle-exclamation mr-2"></i>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-600/30 transition-all active:scale-95 flex items-center justify-center"
          >
            {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : (isRegistering ? '注册新账户' : '登 录')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-slate-400 text-sm">
            {isRegistering ? "已有账号？" : "没有账号？"}
            <button
              onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
              className="text-blue-400 hover:text-blue-300 font-semibold ml-2 hover:underline focus:outline-none"
            >
              {isRegistering ? "立即登录" : "申请试用 (注册)"}
            </button>
          </p>
        </div>
      </div>
      
      <div className="absolute bottom-4 text-slate-500 text-xs">
         &copy; 2024 Lingxiu Financial System. Challenge Cup Entry.
      </div>
    </div>
  );
};

export default Login;
