import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MapPin, Star, ArrowRight, ChefHat, Heart, Flame, Leaf, PartyPopper, Users, DollarSign, Utensils, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../config/api';

const moods = [
  { id: 'romantic', label: 'Romantic', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/20' },
  { id: 'casual', label: 'Casual', icon: Utensils, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  { id: 'celebration', label: 'Celebration', icon: PartyPopper, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  { id: 'healthy', label: 'Healthy', icon: Leaf, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { id: 'adventurous', label: 'Adventurous', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
  { id: 'business', label: 'Business', icon: ChefHat, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
];

const budgets = [
  { id: 'low', label: 'Budget-Friendly', icon: '$', desc: 'Great food, great prices' },
  { id: 'mid', label: 'Moderate', icon: '$$', desc: 'Perfect balance' },
  { id: 'high', label: 'Premium', icon: '$$$', desc: 'Elevated dining' },
];

const cuisineOptions = ['Any', 'Italian', 'Indian', 'Japanese', 'Fusion', 'Seafood', 'Vegan', 'Chinese', 'Mexican'];

const AIRecommend = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState({ mood: '', budget: '', cuisine: 'Any', guests: 2, freeText: '' });
  const [results, setResults] = useState(null);
  const [aiReason, setAiReason] = useState('');
  const [loading, setLoading] = useState(false);

  const getRecommendations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/ai/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: preferences.mood,
          budget: preferences.budget,
          cuisine: preferences.cuisine === 'Any' ? '' : preferences.cuisine,
          guests: preferences.guests,
          preferences: preferences.freeText,
        }),
      });
      const data = await res.json();
      setResults(data.recommendations || []);
      setAiReason(data.aiReason || '');
      setStep(4);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-white font-sans">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-12 px-6 max-w-5xl mx-auto text-center overflow-hidden">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent/8 rounded-full blur-[150px] pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-6">
            <Brain size={14} /> AI-Powered Discovery
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tight mb-4">
            Let AI Find Your<br /><span className="gradient-text">Perfect Restaurant</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">Tell us your mood, budget, and preferences — our AI will curate personalized recommendations just for you.</p>
        </motion.div>
      </section>

      {/* Steps Progress */}
      <div className="max-w-3xl mx-auto px-6 mb-12">
        <div className="flex items-center justify-center gap-3">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= s ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-white/5 text-gray-500 border border-white/10'}`}>
                {s}
              </div>
              {s < 3 && <div className={`w-16 h-0.5 rounded-full transition-all ${step > s ? 'bg-accent' : 'bg-white/10'}`} />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between mt-3 px-2">
          {['Mood', 'Preferences', 'Details'].map((label, i) => (
            <span key={i} className={`text-xs font-semibold ${step > i ? 'text-accent' : 'text-gray-600'}`}>{label}</span>
          ))}
        </div>
      </div>

      {/* Form Steps */}
      <div className="max-w-3xl mx-auto px-6 pb-20">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-extrabold mb-2 text-center">What's the occasion?</h2>
              <p className="text-gray-500 text-center mb-8">Select the mood that fits your dining plans</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {moods.map(m => (
                  <button key={m.id} onClick={() => { setPreferences({ ...preferences, mood: m.id }); setStep(2); }}
                    className={`glass-card p-6 text-center hover:translate-y-0 border transition-all ${
                      preferences.mood === m.id ? `${m.bg} scale-105` : 'border-white/5 hover:border-white/15'
                    }`}>
                    <m.icon size={28} className={`mx-auto mb-3 ${m.color}`} />
                    <p className="font-bold text-white">{m.label}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-extrabold mb-2 text-center">Set your budget</h2>
              <p className="text-gray-500 text-center mb-8">How much are you looking to spend?</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {budgets.map(b => (
                  <button key={b.id} onClick={() => setPreferences({ ...preferences, budget: b.id })}
                    className={`glass-card p-6 text-center hover:translate-y-0 transition-all relative ${
                      preferences.budget === b.id ? 'border-accent bg-accent/10 ring-2 ring-accent/40 shadow-lg shadow-accent/10' : 'border-white/5 hover:border-white/20'
                    }`}>
                    {preferences.budget === b.id && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                    )}
                    <p className="text-3xl font-black gradient-text mb-2">{b.icon}</p>
                    <p className="font-bold text-white">{b.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{b.desc}</p>
                  </button>
                ))}
              </div>

              <div className="mb-8">
                <label className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider text-center">Preferred Cuisine</label>
                <div className="flex flex-wrap justify-center gap-2">
                  {cuisineOptions.map(c => (
                    <button key={c} onClick={() => setPreferences({ ...preferences, cuisine: c })}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                        preferences.cuisine === c ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-white/5 border border-white/8 text-gray-400 hover:text-white'
                      }`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(1)} className="btn-outline px-6 py-3">Back</button>
                <button onClick={() => setStep(3)} disabled={!preferences.budget}
                  className={`btn-primary px-6 py-3 flex items-center gap-2 ${!preferences.budget ? 'opacity-40 cursor-not-allowed' : ''}`}>
                  Next <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-extrabold mb-2 text-center">Any special preferences?</h2>
              <p className="text-gray-500 text-center mb-8">Help our AI personalize your experience</p>

              <div className="glass-card p-6 mb-6 hover:translate-y-0 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Number of Guests</label>
                  <div className="flex items-center gap-4">
                    <Users size={18} className="text-accent" />
                    <input type="range" min="1" max="10" value={preferences.guests} onChange={e => setPreferences({ ...preferences, guests: Number(e.target.value) })}
                      className="flex-1 accent-accent" />
                    <span className="text-xl font-extrabold text-white w-8 text-center">{preferences.guests}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Anything else? (Optional)</label>
                  <textarea value={preferences.freeText} onChange={e => setPreferences({ ...preferences, freeText: e.target.value })}
                    placeholder="e.g., outdoor seating, live music, kid-friendly, quiet ambiance..."
                    className="input-field pl-4 py-3 h-24 resize-none text-sm" />
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(2)} className="btn-outline px-6 py-3">Back</button>
                <button onClick={getRecommendations} disabled={loading}
                  className="btn-primary px-8 py-3 flex items-center gap-2 text-base">
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Sparkles size={18} /> Get AI Picks</>}
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && results && (
            <motion.div key="step4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-success/10 border border-success/20 text-success text-sm font-semibold mb-4">
                  <Sparkles size={14} /> AI Analysis Complete
                </div>
                <h2 className="text-3xl font-extrabold mb-3">Your Perfect Matches</h2>
                {aiReason && (
                  <div className="glass-card p-5 text-left max-w-xl mx-auto hover:translate-y-0 border-l-4 border-accent">
                    <div className="flex items-start gap-3">
                      <Brain size={18} className="text-accent mt-0.5 shrink-0" />
                      <p className="text-gray-300 text-sm leading-relaxed">{aiReason}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {results.map((r, i) => (
                  <motion.div key={r._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }}
                    onClick={() => navigate(`/restaurants/${r._id}`)}
                    className="glass-card overflow-hidden cursor-pointer group flex flex-col md:flex-row hover:translate-y-0 border-l-4"
                    style={{ borderLeftColor: i === 0 ? '#6366f1' : i === 1 ? '#8b5cf6' : '#a78bfa' }}>
                    <div className="w-full md:w-1/3 h-48 md:h-auto overflow-hidden relative">
                      <img src={r.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                        alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 left-3 bg-accent px-3 py-1 rounded-lg text-xs font-bold text-white">#{i + 1} Pick</div>
                    </div>
                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-extrabold text-white group-hover:text-accent transition-colors">{r.name}</h3>
                        <div className="flex items-center gap-1.5 bg-warning/10 border border-warning/20 px-2.5 py-1 rounded-lg">
                          <Star size={12} className="fill-warning text-warning" />
                          <span className="text-xs font-bold text-warning">{r.rating}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 flex items-center gap-1.5 mb-3"><MapPin size={12} className="text-accent" />{r.location}</p>
                      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{r.description}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="bg-accent/10 text-accent border border-accent/20 px-3 py-1 rounded-lg text-xs font-bold">{r.cuisine}</span>
                        <span className="bg-white/5 text-gray-300 border border-white/8 px-3 py-1 rounded-lg text-xs font-bold">{r.priceRange}</span>
                        {r.availableTables > 0 && <span className="bg-success/10 text-success border border-success/20 px-3 py-1 rounded-lg text-xs font-bold">{r.availableTables} tables free</span>}
                        <span className="bg-accent-2/10 text-accent-2 border border-accent-2/20 px-3 py-1 rounded-lg text-xs font-bold">Match: {r.matchScore}%</span>
                      </div>
                      <button className="text-sm font-bold text-accent flex items-center gap-1 group-hover:gap-2 transition-all">
                        Reserve Now <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-10 text-center">
                <button onClick={() => { setStep(1); setResults(null); }} className="btn-outline px-6 py-3 mr-4">Start Over</button>
                <button onClick={() => navigate('/restaurants')} className="btn-primary px-6 py-3">Browse All Restaurants</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </div>
  );
};

export default AIRecommend;
