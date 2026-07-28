import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { Mail, Lock, ShieldCheck, ArrowRight } from 'lucide-react';

const AdminLogin = () => {
  const { login } = useContext(AuthContext);
  const { showToast } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      if (res.role !== 'admin') {
        showToast('Access denied. Admin role required.', 'error');
        return;
      }
      showToast('Logged in as administrator', 'success');
      navigate('/dashboard/admin');
    } else {
      showToast(res.message || 'Login failed', 'error');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 py-12 bg-slate-900 transition-colors">
      <div className="w-full max-w-md p-8 border border-slate-800 rounded-2xl shadow-2xl bg-slate-950/80 text-white backdrop-blur-md">
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl mb-2 animate-float">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Admin Operations Portal</h1>
          <p className="text-xs text-slate-400">Secure entry for Bhubaneswar Tuition Finder management actions</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300" htmlFor="email">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="email"
                type="email"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm text-white placeholder-slate-600"
                placeholder="admin@tuitionfinder.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300" htmlFor="password">Security Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="password"
                type="password"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 text-sm text-white placeholder-slate-600"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-red-800 rounded-xl shadow-md transition duration-200"
          >
            {loading ? 'Authenticating...' : 'Secure Authorization'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        
        <div className="mt-8 text-center text-xs text-slate-500">
          Authorized personnel access only. Actions logged.
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
