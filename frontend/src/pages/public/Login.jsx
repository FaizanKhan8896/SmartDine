import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Mail, Lock, ArrowRight, Eye, EyeOff, X, KeyRound, CheckCircle } from 'lucide-react';
import useStore from '../../store/useStore';
import API from '../../config/api';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot password states
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1=email, 2=new password, 3=success
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotUserId, setForgotUserId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const data = await login(email, password);
      if (data.role === 'admin') {
        // Admin should not login from the public portal
        localStorage.removeItem('userInfo');
        useStore.setState({ user: null });
        setError('Admin access is restricted. Please use the admin portal.');
      } else if (data.role === 'restaurant') navigate('/restaurant-dashboard');
      else navigate('/');
    } catch (err) { setError(err.message || 'Invalid email or password'); }
    setLoading(false);
  };

  const handleForgotSubmitEmail = async (e) => {
    e.preventDefault();
    setForgotLoading(true); setForgotError('');
    try {
      const res = await fetch(`${API}/users/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotUserId(data.userId);
        setForgotStep(2);
      } else {
        setForgotError(data.message || 'Email not found');
      }
    } catch { setForgotError('Server error. Please try again.'); }
    setForgotLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setForgotError('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setForgotError('Password must be at least 6 characters');
      return;
    }
    setForgotLoading(true); setForgotError('');
    try {
      const res = await fetch(`${API}/users/reset-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: forgotUserId, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotStep(3);
      } else {
        setForgotError(data.message || 'Reset failed');
      }
    } catch { setForgotError('Server error. Please try again.'); }
    setForgotLoading(false);
  };

  const closeForgot = () => {
    setShowForgot(false);
    setForgotStep(1);
    setForgotEmail('');
    setForgotUserId('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotError('');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-sans relative overflow-hidden noise-overlay">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="ambient-orb ambient-orb-1 top-[-30%] left-[-20%]" />
        <div className="ambient-orb ambient-orb-2 bottom-[-30%] right-[-20%]" />
        <div className="ambient-orb ambient-orb-3 top-[30%] right-[10%]" />
      </div>
      <div className="fixed inset-0 dot-pattern pointer-events-none z-0 opacity-20" />

      <Link to="/" className="absolute top-8 left-8 hidden sm:flex items-center gap-2 z-10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
          <Utensils className="text-white" size={16} />
        </div>
        <span className="text-lg font-extrabold text-white">Smart<span className="gradient-text">Dine</span></span>
      </Link>

      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md p-8 glass-card-shimmer border-gradient mx-4 relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-accent/30">
            <Utensils className="text-white" size={28} />
          </div>
          <h2 className="text-3xl font-extrabold text-white mb-2 animate-text-glow">Welcome Back</h2>
          <p className="text-gray-500 text-sm">Sign in to manage your reservations</p>
        </div>

        {error && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-6 text-sm font-bold">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="input-field pl-11 py-3.5 text-sm" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Password</label>
              <button type="button" onClick={() => setShowForgot(true)} className="text-xs font-semibold text-accent hover:text-accent-2 transition-colors">Forgot?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="input-field pl-11 pr-11 py-3.5 text-sm" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn-glow py-3.5 flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-60 rounded-xl">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Sign In <ArrowRight size={16} /></>}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">Don't have an account? <Link to="/register" className="text-accent font-bold hover:text-accent-2 transition-colors">Sign up</Link></p>
        </div>

        <div className="mt-6 p-3 bg-surface-2/50 rounded-xl border border-white/5">
          <p className="text-[10px] text-gray-600 text-center font-medium">Demo: user@smartdine.com / password123 • owner@smartdine.com / password123</p>
        </div>
      </motion.div>

      {/* ===== FORGOT PASSWORD MODAL ===== */}
      <AnimatePresence>
        {showForgot && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={closeForgot}>
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-surface border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
              <button onClick={closeForgot} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                <X size={20} />
              </button>

              {forgotStep === 1 && (
                <div>
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
                      <KeyRound size={24} className="text-accent" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-white mb-1">Reset Password</h3>
                    <p className="text-gray-500 text-sm">Enter your email to verify your account</p>
                  </div>
                  {forgotError && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-4 text-sm font-bold">{forgotError}</div>}
                  <form onSubmit={handleForgotSubmitEmail} className="space-y-4">
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                        placeholder="Enter your registered email" className="input-field pl-11 py-3.5 text-sm" />
                    </div>
                    <button type="submit" disabled={forgotLoading}
                      className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                      {forgotLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Verify Email <ArrowRight size={16} /></>}
                    </button>
                  </form>
                </div>
              )}

              {forgotStep === 2 && (
                <div>
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center mx-auto mb-4">
                      <Lock size={24} className="text-success" />
                    </div>
                    <h3 className="text-2xl font-extrabold text-white mb-1">Set New Password</h3>
                    <p className="text-gray-500 text-sm">Email verified! Create your new password</p>
                  </div>
                  {forgotError && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-4 text-sm font-bold">{forgotError}</div>}
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)}
                          placeholder="Min 6 characters" className="input-field pl-11 py-3.5 text-sm" minLength={6} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password" className="input-field pl-11 py-3.5 text-sm" minLength={6} />
                      </div>
                    </div>
                    <button type="submit" disabled={forgotLoading}
                      className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-sm disabled:opacity-60">
                      {forgotLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Reset Password <ArrowRight size={16} /></>}
                    </button>
                  </form>
                </div>
              )}

              {forgotStep === 3 && (
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-success/10 border border-success/20 flex items-center justify-center mx-auto mb-5">
                    <CheckCircle size={32} className="text-success" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-white mb-2">Password Reset!</h3>
                  <p className="text-gray-400 text-sm mb-6">Your password has been updated successfully. You can now sign in with your new password.</p>
                  <button onClick={closeForgot} className="btn-primary px-8 py-3 text-sm">
                    Back to Login
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login;
