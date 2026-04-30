import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Utensils, Mail, Lock, User, ArrowRight } from 'lucide-react';
import useStore from '../../store/useStore';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useStore();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register(formData);
      if (formData.role === 'restaurant') navigate('/restaurant-dashboard');
      else navigate('/');
    } catch (err) { setError(err.message || 'Registration failed'); }
    setLoading(false);
  };

  const set = (key, val) => setFormData({ ...formData, [key]: val });

  return (
    <div className="min-h-screen bg-background flex items-center justify-center font-sans relative overflow-hidden py-12">
      <div className="absolute top-[-30%] right-[-20%] w-[60%] h-[60%] rounded-full bg-accent/5 blur-[150px]" />

      <Link to="/" className="absolute top-8 left-8 hidden sm:flex items-center gap-2 z-10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
          <Utensils className="text-white" size={16} />
        </div>
        <span className="text-lg font-extrabold text-white">Smart<span className="gradient-text">Dine</span></span>
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 glass-card hover:translate-y-0 mx-4 relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white mb-2">Create Account</h2>
          <p className="text-gray-500 text-sm">Join the premium dining network</p>
        </div>

        {error && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-6 text-sm font-bold">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Account Type</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ id: 'user', label: 'Diner' }, { id: 'restaurant', label: 'Restaurant' }].map(r => (
                <button key={r.id} type="button" onClick={() => set('role', r.id)}
                  className={`py-3 rounded-xl font-bold text-sm transition-all ${formData.role === r.id ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-surface border border-white/8 text-gray-400 hover:text-white'}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="text" required value={formData.name} onChange={e => set('name', e.target.value)} placeholder="John Doe" className="input-field pl-11 py-3.5 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="email" required value={formData.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" className="input-field pl-11 py-3.5 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="password" required value={formData.password} onChange={e => set('password', e.target.value)} placeholder="Min 6 characters" className="input-field pl-11 py-3.5 text-sm" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-sm mt-2 disabled:opacity-60">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Create Account <ArrowRight size={16} /></>}
          </button>
        </form>

        <p className="mt-8 text-center text-gray-500 text-sm">
          Already have an account? <Link to="/login" className="text-accent font-bold hover:text-accent-2 transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
