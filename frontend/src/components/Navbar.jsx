import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Utensils, User, LogOut, CalendarCheck, ChevronDown, Brain } from 'lucide-react';
import useStore from '../store/useStore';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useStore();

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); setShowDropdown(false); }, [location.pathname]);

  const isHome = location.pathname === '/';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-background/90 backdrop-blur-xl border-b border-white/5 py-3' : `${isHome ? 'bg-transparent' : 'bg-background/80 backdrop-blur-md'} py-5`}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-lg shadow-accent/20 group-hover:shadow-accent/40 transition-shadow">
            <Utensils className="text-white" size={18} />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">Smart<span className="gradient-text">Dine</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-1">
          {[
            { to: '/', label: 'Home' },
            { to: '/restaurants', label: 'Restaurants' },
            { to: '/ai-recommend', label: 'AI Picks', icon: Brain },
          ].map(link => (
            <Link key={link.to} to={link.to}
              className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${location.pathname === link.to ? 'text-white' : 'text-gray-400 hover:text-white'}`}>
              {location.pathname === link.to && (
                <motion.div layoutId="navActiveIndicator" className="absolute inset-0 bg-white/8 border border-white/10 rounded-xl"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }} />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {link.icon && <link.icon size={14} className="text-accent" />} {link.label}
              </span>
            </Link>
          ))}

          <div className="w-px h-6 bg-white/10 mx-3" />

          {user ? (
            <div className="relative">
              <button onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center text-white text-sm font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-white max-w-[100px] truncate">{user.name}</span>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-56 bg-surface border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                    <div className="p-3 border-b border-white/5">
                      <p className="text-xs text-gray-500 font-medium">Signed in as</p>
                      <p className="text-sm text-white font-semibold truncate">{user.email}</p>
                    </div>
                    <div className="p-1">
                      <button onClick={() => { setShowDropdown(false); navigate('/my-bookings'); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                        <CalendarCheck size={16} /> My Bookings
                      </button>
                      {user.role === 'restaurant' && (
                        <button onClick={() => { setShowDropdown(false); navigate('/restaurant-dashboard'); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <Utensils size={16} /> Restaurant Portal
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <button onClick={() => { setShowDropdown(false); navigate('/admin'); }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                          <User size={16} /> Admin Panel
                        </button>
                      )}
                    </div>
                    <div className="p-1 border-t border-white/5">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/login')} className="btn-outline text-sm py-2 px-4">Log in</button>
              <button onClick={() => navigate('/register')} className="btn-primary text-sm py-2 px-5">Sign up</button>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/5 bg-background/95 backdrop-blur-xl">
            <div className="px-6 py-4 flex flex-col gap-1">
              <Link to="/" className="py-3 text-lg font-medium text-gray-200">Home</Link>
              <Link to="/restaurants" className="py-3 text-lg font-medium text-gray-200">Restaurants</Link>
              <Link to="/ai-recommend" className="py-3 text-lg font-medium text-accent flex items-center gap-2"><Brain size={18} /> AI Picks</Link>
              <div className="h-px bg-white/10 my-2" />
              {user ? (
                <>
                  <span className="py-2 text-sm text-gray-400">Hi, {user.name}</span>
                  <Link to="/my-bookings" className="py-3 text-lg font-medium text-gray-200">My Bookings</Link>
                  {user.role === 'restaurant' && <Link to="/restaurant-dashboard" className="py-3 text-lg font-medium text-gray-200">Restaurant Portal</Link>}
                  {user.role === 'admin' && <Link to="/admin" className="py-3 text-lg font-medium text-gray-200">Admin Panel</Link>}
                  <button onClick={handleLogout} className="mt-2 w-full py-3 bg-red-500/10 text-red-400 rounded-xl font-semibold">Sign Out</button>
                </>
              ) : (
                <>
                  <button onClick={() => navigate('/login')} className="py-3 text-lg font-medium text-white">Log in</button>
                  <button onClick={() => navigate('/register')} className="mt-2 btn-primary w-full py-3 text-center">Sign up</button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
