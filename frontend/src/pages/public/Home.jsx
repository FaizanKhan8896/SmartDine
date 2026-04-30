import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { MapPin, Search, ArrowRight, Star, Award, TrendingUp, ChevronRight, Sparkles, Brain, Shield, Clock, Zap, Globe, Users, CalendarCheck, ChefHat, Quote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Hero3D from '../../components/Hero3D';
import ParticleField from '../../components/ParticleField';
import TypewriterText from '../../components/TypewriterText';
import CuisineExplorer from '../../components/CuisineExplorer';
import API from '../../config/api';

const fadeUp = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } };
const fadeScale = { hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } };
const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };

const AnimatedCounter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const end = parseInt(target);
    const duration = 2000;
    const step = Math.ceil(end / (duration / 30));
    const timer = setInterval(() => { start += step; if (start >= end) { setCount(end); clearInterval(timer); } else setCount(start); }, 30);
    return () => clearInterval(timer);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

const SectionTitle = ({ icon: Icon, iconColor, badge, title, subtitle }) => (
  <div className="text-center mb-14">
    {badge && <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-5"><Icon size={14} className={iconColor} /> {badge}</div>}
    <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">{title}</h2>
    {subtitle && <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">{subtitle}</p>}
  </div>
);

const Home = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch(`${API}/restaurants`).then(r => r.json()).then(data => setRestaurants(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  const handleSearch = () => navigate(`/restaurants${search ? `?search=${encodeURIComponent(search)}` : ''}`);

  const features = [
    { icon: Brain, color: 'text-violet-400', bg: 'bg-violet-500/10', title: 'AI-Powered Discovery', desc: 'Our AI analyzes your preferences to recommend perfect dining matches tailored to your taste and mood.' },
    { icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10', title: 'Instant Booking', desc: 'Reserve tables in seconds with real-time availability. No phone calls, no waiting — instant confirmation.' },
    { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10', title: 'Verified Restaurants', desc: 'Every restaurant is reviewed and approved by our team ensuring quality, hygiene, and service excellence.' },
    { icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10', title: 'Real-Time Updates', desc: 'Live table availability powered by WebSockets. See open tables update in real-time as bookings happen.' },
    { icon: Globe, color: 'text-pink-400', bg: 'bg-pink-500/10', title: 'Multi-Cuisine Network', desc: 'From Italian trattorias to Japanese sushi bars — explore diverse cuisines from our growing partner network.' },
    { icon: CalendarCheck, color: 'text-cyan-400', bg: 'bg-cyan-500/10', title: 'Smart Management', desc: 'Restaurant owners get powerful dashboards with table management, booking analytics, and revenue tracking.' },
  ];

  const testimonials = [
    { name: 'Priya Sharma', role: 'Food Blogger', text: 'SmartDine completely changed how I discover restaurants. The AI recommendations are scarily accurate — it knew I wanted rooftop Italian before I did!', rating: 5, avatar: 'https://i.pravatar.cc/100?img=5' },
    { name: 'Rahul Mehta', role: 'Business Executive', text: 'I use SmartDine for all my client dinners. The instant booking and QR confirmation make me look incredibly organized. The premium restaurants are top-notch.', rating: 5, avatar: 'https://i.pravatar.cc/100?img=12' },
    { name: 'Ananya Patel', role: 'Restaurant Owner', text: 'As a partner, SmartDine brought us 40% more bookings in the first month. The dashboard analytics help me optimize table turnover and track revenue effortlessly.', rating: 5, avatar: 'https://i.pravatar.cc/100?img=23' },
  ];

  const howItWorks = [
    { step: '01', title: 'Discover', desc: 'Browse our curated collection or let AI find your perfect match based on mood, cuisine, and budget.', color: 'from-violet-500 to-indigo-500' },
    { step: '02', title: 'Reserve', desc: 'Pick your date, time, and table. See real-time availability and confirm with a small advance fee.', color: 'from-indigo-500 to-blue-500' },
    { step: '03', title: 'Dine', desc: 'Show your QR code at the restaurant. The advance is deducted from your bill. Enjoy your meal!', color: 'from-blue-500 to-cyan-500' },
  ];

  return (
    <div className="min-h-screen bg-background text-white font-sans selection:bg-accent/30 overflow-hidden noise-overlay">
      <ParticleField count={50} />
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="ambient-orb ambient-orb-1 top-[-20%] left-[-10%]" />
        <div className="ambient-orb ambient-orb-2 bottom-[-15%] right-[-10%]" />
        <div className="ambient-orb ambient-orb-3 top-[40%] right-[20%]" />
      </div>

      <div className="relative z-10">
        <Navbar />

        {/* ===== HERO ===== */}
        <section className="relative pt-32 pb-20 lg:pt-44 lg:pb-28 px-6 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div initial="hidden" animate="show" variants={stagger} className="flex-1 text-center lg:text-left">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-8">
                <Sparkles size={14} /> AI-Powered Restaurant Platform
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-[1.05]">
                Elevate Your<br />
                <TypewriterText
                  words={['Dining Experience', 'Table Booking', 'Food Discovery', 'AI Recommendations']}
                  className="gradient-text-rainbow"
                />
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-gray-400 mb-10 max-w-xl font-medium leading-relaxed">
                Discover restaurants with AI-powered recommendations, book tables in real-time, and enjoy seamless dining experiences.
              </motion.p>
              <motion.div variants={fadeUp} className="w-full max-w-xl bg-surface/80 backdrop-blur-xl border border-white/8 p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center bg-white/5 rounded-xl px-4 py-3">
                  <Search className="text-accent mr-3 shrink-0" size={18} />
                  <input type="text" placeholder="Restaurant, cuisine, or city..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} className="w-full bg-transparent text-white placeholder-gray-500 outline-none text-sm font-medium" />
                </div>
                <button onClick={handleSearch} className="btn-glow px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-sm whitespace-nowrap">Find Tables <ArrowRight size={16} /></button>
              </motion.div>
              <motion.div variants={fadeUp} className="flex gap-2 mt-5 justify-center lg:justify-start flex-wrap">
                <button onClick={() => navigate('/ai-recommend')} className="flex items-center gap-2 px-4 py-2 bg-accent-2/10 border border-accent-2/20 text-accent-2 rounded-xl text-sm font-bold hover:bg-accent-2/20 transition-colors">
                  <Brain size={14} /> Try AI Recommendations
                </button>
                <button onClick={() => navigate('/restaurants')} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/8 text-gray-300 rounded-xl text-sm font-bold hover:bg-white/10 transition-colors">
                  Browse All
                </button>
              </motion.div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.8, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.2, delay: 0.3, type: 'spring' }} className="hidden sm:block w-56 h-56 sm:w-72 sm:h-72 md:w-96 md:h-96 relative flex-shrink-0">
              <div className="absolute inset-0 bg-accent/15 rounded-full blur-[80px] animate-pulse-glow" />
              <div className="absolute w-3 h-3 rounded-full bg-accent/60 animate-orbit" style={{ top: '20%', left: '50%' }} />
              <div className="absolute w-2 h-2 rounded-full bg-accent-2/60 animate-orbit" style={{ top: '50%', left: '50%', animationDelay: '-3s', animationDuration: '12s' }} />
              <Hero3D />
            </motion.div>
          </div>
        </section>

        {/* ===== STATS BAR ===== */}
        <section className="py-8 border-y border-white/5 bg-surface/30 backdrop-blur-sm animate-border-glow">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Partner Restaurants', value: restaurants.length || 50, suffix: '+' },
              { label: 'Happy Diners', value: 10000, suffix: '+' },
              { label: 'Tables Booked', value: 25000, suffix: '+' },
              { label: 'AI Recommendations', value: 5000, suffix: '+' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white"><AnimatedCounter target={s.value} suffix={s.suffix} /></p>
                <p className="text-xs text-gray-500 font-semibold mt-1 uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== AI RECOMMENDATION CTA ===== */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, type: 'spring' }}
              className="relative glass-card-shimmer p-10 md:p-16 border-gradient hover:translate-y-0">
              <div className="absolute top-0 right-0 w-72 h-72 bg-accent/10 rounded-full blur-[100px]" />
              <div className="absolute bottom-0 left-0 w-56 h-56 bg-accent-2/10 rounded-full blur-[80px]" />
              <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-5">
                    <Brain size={14} /> New: AI-Powered
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black mb-4">Let AI Choose <span className="gradient-text">For You</span></h2>
                  <p className="text-gray-400 text-lg mb-6 max-w-lg">Tell us your mood, budget, and cuisine preference — our intelligent recommendation engine will curate the perfect dining options in seconds.</p>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => navigate('/ai-recommend')} className="btn-primary px-8 py-4 text-base flex items-center gap-2"><Sparkles size={18} /> Get AI Picks</button>
                    <button onClick={() => navigate('/restaurants')} className="btn-outline px-8 py-4 text-base">Or Browse Manually</button>
                  </div>
                </div>
                <div className="w-64 h-64 shrink-0 relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-accent-2/20 rounded-3xl blur-xl" />
                  <div className="relative bg-surface border border-white/10 rounded-3xl p-6 h-full flex flex-col justify-center items-center gap-4">
                    <Brain size={48} className="text-accent" />
                    <div className="space-y-2 w-full">
                      {['Analyzing preferences...', 'Matching cuisines...', 'Finding best tables...'].map((t, i) => (
                        <div key={i} className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${i < 2 ? 'bg-success' : 'bg-accent animate-pulse'}`} /><span className="text-xs text-gray-400">{t}</span></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section className="py-24 border-t border-white/5">
          <div className="max-w-6xl mx-auto px-6">
            <SectionTitle icon={Zap} iconColor="text-amber-400" badge="Simple & Fast" title="How SmartDine Works" subtitle="Three simple steps from discovery to dining — powered by technology." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {howItWorks.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 30, rotateX: 10 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2, duration: 0.7 }}
                  className="glass-card-shimmer p-8 text-center relative overflow-hidden group" style={{ perspective: '1000px' }}>
                  <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${item.color}`} />
                  <div className={`text-6xl font-black bg-gradient-to-br ${item.color} bg-clip-text text-transparent mb-6 opacity-20 group-hover:opacity-40 transition-opacity`}>{item.step}</div>
                  <h3 className="text-xl font-extrabold text-white mb-3">{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FEATURES GRID ===== */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <SectionTitle icon={Sparkles} iconColor="text-accent" badge="Platform Features" title={<>Why Diners <span className="gradient-text">Love Us</span></>} subtitle="Every feature designed to make your dining experience effortless and delightful." />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="glass-card p-7 group border-gradient">
                  <div className={`w-12 h-12 rounded-2xl ${f.bg} border border-white/5 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <f.icon size={22} className={f.color} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CUISINE EXPLORER ===== */}
        <CuisineExplorer restaurants={restaurants} />

        {/* ===== TRENDING ===== */}
        <section className="py-24 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex justify-between items-end mb-14">
              <div>
                <h2 className="text-3xl md:text-4xl font-extrabold mb-3 flex items-center gap-3"><TrendingUp className="text-accent" size={28} /> Trending Now</h2>
                <p className="text-gray-500 font-medium">The most booked restaurants this week.</p>
              </div>
              <button onClick={() => navigate('/restaurants')} className="hidden md:flex items-center gap-2 text-accent font-bold text-sm hover:text-accent-2 transition-colors group">Explore All <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurants.slice(0, 6).map((r, idx) => (
                <motion.div key={r._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -10, scale: 1.02 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 300, delay: idx * 0.08 }} onClick={() => navigate(`/restaurants/${r._id}`)} className="glass-card overflow-hidden cursor-pointer group">
                  <div className="relative h-56 overflow-hidden">
                    <img src={r.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent opacity-80" />
                    <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      <Star size={12} className="fill-warning text-warning" /><span className="text-xs font-bold text-white">{r.rating}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-xl font-extrabold text-white mb-1 group-hover:text-accent transition-colors">{r.name}</h3>
                      <p className="text-gray-300 flex items-center gap-1.5 text-sm font-medium"><MapPin size={12} className="text-accent" /> {r.location}</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="bg-accent/10 text-accent border border-accent/20 px-3 py-1 rounded-lg text-xs font-bold">{r.cuisine}</span>
                      <span className="bg-success/10 text-success border border-success/20 px-3 py-1 rounded-lg text-xs font-bold">{r.priceRange || '$$'}</span>
                      {r.availableTables > 0 && <span className="bg-success/10 text-success border border-success/20 px-3 py-1 rounded-lg text-xs font-bold">{r.availableTables} tables free</span>}
                    </div>
                    <p className="text-gray-500 text-xs line-clamp-2 mb-4">{r.description}</p>
                    <div className="flex justify-between items-center pt-3 border-t border-white/5">
                      <div className="flex items-center gap-1 text-gray-500 text-xs"><Clock size={12} />{r.openTime} - {r.closeTime}</div>
                      <span className="text-xs font-bold text-accent flex items-center gap-1">Book Now <ArrowRight size={12} /></span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            {restaurants.length === 0 && <div className="text-center py-20"><p className="text-gray-500 font-medium">Loading restaurants...</p></div>}
          </div>
        </section>

        {/* ===== TESTIMONIALS ===== */}
        <section className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <SectionTitle icon={Quote} iconColor="text-pink-400" badge="Testimonials" title={<>What Our Users <span className="gradient-text">Say</span></>} subtitle="Thousands of happy diners and restaurant partners trust SmartDine." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.7 }}
                  className="glass-card p-7 relative border-gradient">
                  <Quote size={32} className="text-accent/10 absolute top-5 right-5" />
                  <div className="flex gap-1 mb-4">{Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={14} className="fill-warning text-warning" />)}</div>
                  <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                    <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                    <div><p className="font-bold text-white text-sm">{t.name}</p><p className="text-xs text-gray-500">{t.role}</p></div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== PARTNER CTA ===== */}
        <section className="py-24 border-t border-white/5">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Own a Restaurant?<br /><span className="gradient-text">Partner With Us</span></h2>
              <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto">Join our network of premium dining establishments. Reach thousands of diners and streamline your reservation management with AI-powered analytics.</p>
              <div className="flex gap-4 justify-center flex-wrap">
                <button onClick={() => navigate('/partner')} className="btn-glow px-8 py-4 text-base flex items-center gap-2">Get Started <ArrowRight size={18} /></button>
                <button onClick={() => navigate('/restaurants')} className="btn-outline px-8 py-4 text-base">Explore Restaurants</button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ===== NEWSLETTER ===== */}
        <section className="py-16 border-t border-white/5">
          <div className="max-w-2xl mx-auto px-6 text-center">
            <h3 className="text-2xl font-extrabold mb-3">Stay in the Loop</h3>
            <p className="text-gray-500 text-sm mb-6">Get notified about new restaurants, exclusive deals, and AI features.</p>
            <div className="flex gap-2 max-w-md mx-auto">
              <input type="email" placeholder="your@email.com" className="input-field pl-4 py-3 text-sm flex-1" />
              <button className="btn-primary px-6 py-3 text-sm whitespace-nowrap">Subscribe</button>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default Home;
