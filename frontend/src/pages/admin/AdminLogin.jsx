import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import useStore from '../../store/useStore';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login(email, password);
      if (data.role === 'admin') {
        navigate('/admin');
      } else {
        // Not an admin — reject and logout
        localStorage.removeItem('userInfo');
        useStore.setState({ user: null });
        setError('Access denied. This portal is for administrators only.');
      }
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-sans relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-30%] left-[-20%] w-[500px] h-[500px] rounded-full bg-red-500/5 blur-[150px]" />
        <div className="absolute bottom-[-30%] right-[-20%] w-[500px] h-[500px] rounded-full bg-orange-500/5 blur-[150px]" />
      </div>
      <div className="fixed inset-0 dot-pattern pointer-events-none z-0 opacity-10" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md p-6 sm:p-8 mx-4 relative z-10 rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.9), rgba(17, 24, 39, 0.7))',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(239, 68, 68, 0.15)',
        }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-red-500/20">
            <Shield className="text-white" size={28} />
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-2">Admin Access</h2>
          <p className="text-gray-500 text-sm">Authorized personnel only</p>
        </div>

        {/* Security notice */}
        <div className="flex items-start gap-3 p-3 mb-6 rounded-xl bg-amber-500/5 border border-amber-500/15">
          <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-amber-400/80 font-medium leading-relaxed">
            This is a restricted admin portal. Unauthorized access attempts are logged and monitored.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@smartdine.com"
                className="input-field pl-11 py-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pl-11 pr-11 py-3.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-60 rounded-xl font-bold text-white transition-all"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #f97316)',
              boxShadow: '0 8px 32px rgba(239, 68, 68, 0.25)',
            }}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Authenticate <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-600 text-xs">SmartDine Admin Console v1.0</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
