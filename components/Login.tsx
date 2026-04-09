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
          setPassword(''); // Clear password on failure
        }
      }
    } catch (err) {
      setError("系统错误，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1E2A3A] relative overflow-hidden font-sans">
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="flex flex-col lg:flex-row w-full max-w-6xl z-10 gap-8 px-4 items-center">
        
        {/* Left Side: Login Form */}
        <div className="w-full max-w-md bg-[#253241]/80 backdrop-blur-lg border border-white/10 p-8 rounded-2xl shadow-2xl animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#3474DB] to-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
              <i className="fa-solid fa-shield-cat text-3xl text-white"></i>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-wide">灵嗅 Lingxiu</h1>
            <p className="text-blue-200 text-sm mt-2">中小银行信贷与信誉双控系统</p>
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
                  className="w-full bg-[#1E2A3A]/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-[#3474DB] focus:ring-1 focus:ring-[#3474DB] transition-colors"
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
                      className="w-full bg-[#1E2A3A]/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-[#3474DB] focus:ring-1 focus:ring-[#3474DB] transition-colors"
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
                  className="w-full bg-[#1E2A3A]/50 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-[#3474DB] focus:ring-1 focus:ring-[#3474DB] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-200 text-sm p-3 rounded-lg flex items-center animate-shake">
                <i className="fa-solid fa-circle-exclamation mr-2"></i>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#3474DB] hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-600/30 transition-all active:scale-95 flex items-center justify-center"
            >
              {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : (isRegistering ? '注册新账户' : '登 录')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              {isRegistering ? "已有账号？" : "没有账号？"}
              <button
                onClick={() => { setIsRegistering(!isRegistering); setError(''); setPassword(''); }}
                className="text-blue-400 hover:text-blue-300 font-semibold ml-2 hover:underline focus:outline-none"
              >
                {isRegistering ? "立即登录" : "申请试用 (注册)"}
              </button>
            </p>
          </div>
        </div>

        {/* Right Side: Core Technical Architecture */}
        <div className="flex-1 w-full max-w-2xl text-white space-y-8 hidden lg:block animate-slide-up">
           <div>
              <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                 <i className="fa-solid fa-layer-group text-[#3474DB]"></i>
                 核心技术架构 V2.0
              </h2>
              <p className="text-blue-200 leading-relaxed text-lg">
                 专为中小银行打造，实现信贷风险全流程管控与银行品牌信誉维护的闭环风控体系。
              </p>
           </div>

           <div className="grid grid-cols-2 gap-4">
              {/* Card 1 */}
              <div className="bg-[#2C3A4B]/50 border border-white/10 p-5 rounded-xl hover:bg-[#2C3A4B] transition-colors">
                 <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 mb-3">
                    <i className="fa-solid fa-id-card-clip text-2xl"></i>
                 </div>
                 <h3 className="font-bold text-lg mb-1">双控画像构建</h3>
                 <p className="text-sm text-slate-400">融合信贷与信誉数据，构建全生命周期风险档案。</p>
              </div>

              {/* Card 2 */}
              <div className="bg-[#2C3A4B]/50 border border-white/10 p-5 rounded-xl hover:bg-[#2C3A4B] transition-colors">
                 <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center text-purple-400 mb-3">
                    <i className="fa-solid fa-gavel text-2xl"></i>
                 </div>
                 <h3 className="font-bold text-lg mb-1">智能决策引擎</h3>
                 <p className="text-sm text-slate-400">输出具体的“授信/贷后”及“声誉处置”决策建议。</p>
              </div>

              {/* Card 3 */}
              <div className="bg-[#2C3A4B]/50 border border-white/10 p-5 rounded-xl hover:bg-[#2C3A4B] transition-colors">
                 <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center text-green-400 mb-3">
                    <i className="fa-solid fa-chart-line text-2xl"></i>
                 </div>
                 <h3 className="font-bold text-lg mb-1">宏观压力测试</h3>
                 <p className="text-sm text-slate-400">模拟极端场景下的行业风险敞口与传染路径。</p>
              </div>

              {/* Card 4 */}
              <div className="bg-[#2C3A4B]/50 border border-white/10 p-5 rounded-xl hover:bg-[#2C3A4B] transition-colors">
                 <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400 mb-3">
                    <i className="fa-solid fa-share-nodes text-2xl"></i>
                 </div>
                 <h3 className="font-bold text-lg mb-1">风险传导图谱</h3>
                 <p className="text-sm text-slate-400">知识图谱推理风险传导路径，识别隐性关联风险。</p>
              </div>
           </div>
        </div>

      </div>
      
      <div className="absolute bottom-4 text-slate-500 text-xs lg:hidden">
         &copy; 2024 Lingxiu Risk Persona System.
      </div>
    </div>
  );
};

export default Login;