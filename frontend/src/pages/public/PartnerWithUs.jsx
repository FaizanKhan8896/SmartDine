import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Shield, BarChart3, Users, Zap, Globe, ArrowRight, ChefHat } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const PartnerWithUs = () => {
  const navigate = useNavigate();

  const benefits = [
    { icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', title: 'Increase Revenue', desc: 'Our partners report an average of 40% increase in bookings within the first month of joining SmartDine.' },
    { icon: BarChart3, color: 'text-violet-400', bg: 'bg-violet-500/10', title: 'Smart Analytics', desc: 'Get real-time dashboards with booking trends, table utilization, peak hours, and revenue tracking.' },
    { icon: Globe, color: 'text-blue-400', bg: 'bg-blue-500/10', title: 'Digital Presence', desc: 'Get a premium profile page with photo gallery, reviews, and AI-powered recommendation placement.' },
    { icon: Users, color: 'text-amber-400', bg: 'bg-amber-500/10', title: 'New Customers', desc: 'Reach thousands of active diners searching for restaurants. Our AI recommends you to matching customers.' },
    { icon: Shield, color: 'text-pink-400', bg: 'bg-pink-500/10', title: 'Secure Payments', desc: 'Advance booking fees collected securely via Razorpay. Automatic settlement to your bank account.' },
    { icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-500/10', title: 'Easy Management', desc: 'Manage tables, view bookings, and control availability from your powerful restaurant dashboard.' },
  ];

  const steps = [
    { num: '01', title: 'Register', desc: 'Fill out a simple registration form with your restaurant details, cuisine, and photos.' },
    { num: '02', title: 'Get Approved', desc: 'Our team reviews your application within 24 hours to ensure quality standards.' },
    { num: '03', title: 'Go Live', desc: 'Add your tables, set your schedule, and start receiving bookings immediately.' },
  ];

  return (
    <div className="min-h-screen bg-background text-white font-sans">
      <Navbar />
      <section className="relative pt-36 pb-24 px-6 max-w-6xl mx-auto text-center overflow-hidden">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/8 rounded-full blur-[150px] pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-6">
            <ChefHat size={14} /> Restaurant Partners
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-tight mb-6">Grow Your Restaurant<br />with <span className="gradient-text">SmartDine</span></h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10">Join our network of premium dining establishments. Reach thousands of diners, manage bookings effortlessly, and leverage AI-powered analytics.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button onClick={() => navigate('/register')} className="btn-primary px-8 py-4 text-base flex items-center gap-2"><ArrowRight size={18} /> Start Free Trial</button>
            <button onClick={() => navigate('/restaurants')} className="btn-outline px-8 py-4 text-base">View Partners</button>
          </div>
        </motion.div>
      </section>

      <section className="py-12 border-y border-white/5 bg-surface/30">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[{ v: '500+', l: 'Partners' }, { v: '40%', l: 'Booking Increase' }, { v: '25K+', l: 'Monthly Diners' }, { v: '4.9★', l: 'Satisfaction' }].map((s, i) => (
            <div key={i}><p className="text-3xl font-black text-white">{s.v}</p><p className="text-xs text-gray-500 font-semibold mt-1 uppercase">{s.l}</p></div>
          ))}
        </div>
      </section>

      <section className="py-24 max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-5xl font-black mb-4">Why Partner <span className="gradient-text">With Us?</span></h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">Everything you need to grow, powered by AI.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((b, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="glass-card p-7 hover:translate-y-0 group">
              <div className={`w-12 h-12 rounded-2xl ${b.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <b.icon size={22} className={b.color} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{b.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-24 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-14">Get Started in <span className="gradient-text">3 Steps</span></h2>
          <div className="space-y-8">
            {steps.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                className="glass-card p-8 flex items-start gap-6 hover:translate-y-0">
                <div className="text-4xl font-black gradient-text shrink-0">{s.num}</div>
                <div><h3 className="text-xl font-bold text-white mb-2">{s.title}</h3><p className="text-gray-400 leading-relaxed">{s.desc}</p></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="glass-card p-12 hover:translate-y-0 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-accent-2/5" />
            <div className="relative z-10">
              <h2 className="text-3xl font-black mb-4">Ready to Grow?</h2>
              <p className="text-gray-400 mb-8">Join SmartDine today. No setup fees, no commitments.</p>
              <button onClick={() => navigate('/register')} className="btn-primary px-10 py-4 text-lg">Register Your Restaurant →</button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default PartnerWithUs;
