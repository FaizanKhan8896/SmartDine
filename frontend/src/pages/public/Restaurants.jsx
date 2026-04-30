import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Star, LayoutGrid, List, SlidersHorizontal, X, Sparkles, ArrowRight, Clock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import API from '../../config/api';

const Restaurants = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [activeFilter, setActiveFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['All', 'Fusion', 'Seafood', 'Italian', 'Japanese', 'Indian', 'Vegan'];

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (activeFilter !== 'All') params.set('cuisine', activeFilter);
    
    fetch(`${API}/restaurants?${params.toString()}`)
      .then(r => r.json())
      .then(data => { setRestaurants(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [searchQuery, activeFilter]);

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans noise-overlay">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="ambient-orb ambient-orb-1 top-[-10%] left-[-15%]" />
        <div className="ambient-orb ambient-orb-2 bottom-[-10%] right-[-10%]" />
      </div>
      <div className="fixed inset-0 dot-pattern pointer-events-none z-0 opacity-20" />
      <Navbar />

      <main className="pt-28 pb-16 px-6 max-w-7xl mx-auto w-full flex-grow relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-4">
              <Sparkles size={14} /> Discover & Book
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-3 animate-text-glow">Restaurant <span class="gradient-text">Directory</span></h1>
            <p className="text-gray-500 text-lg font-medium">{restaurants.length} premium restaurants available</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="text" placeholder="Search restaurants..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="input-field pl-11 py-3 text-sm" />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <div className="flex bg-surface border border-white/8 p-1 rounded-xl gap-1">
                {[{ id: 'grid', icon: LayoutGrid }, { id: 'list', icon: List }].map(v => (
                  <button key={v.id} onClick={() => setViewMode(v.id)}
                    className={`p-2.5 rounded-lg transition-all ${viewMode === v.id ? 'bg-accent/10 text-accent' : 'text-gray-500 hover:text-gray-300'}`}>
                    <v.icon size={16} />
                  </button>
                ))}
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className="md:hidden p-2.5 rounded-xl bg-surface border border-white/8 text-gray-400">
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
          className={`flex overflow-x-auto gap-2 pb-4 mb-8 hide-scrollbar ${showFilters ? '' : 'hidden md:flex'}`}>
          {categories.map((cat, i) => (
            <motion.button key={cat} onClick={() => setActiveFilter(cat)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className={`px-5 py-2.5 rounded-xl whitespace-nowrap text-sm font-semibold transition-all ${
                activeFilter === cat
                  ? 'bg-gradient-to-r from-accent to-accent-2 text-white shadow-lg shadow-accent/30'
                  : 'bg-surface border border-white/8 text-gray-400 hover:text-white hover:border-accent/30'
              }`}>
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-10 h-10 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
          </div>
        ) : (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 max-w-3xl'}`}>
            <AnimatePresence mode="popLayout">
              {restaurants.map((r, i) => (
                <motion.div key={r._id} layout initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  onClick={() => navigate(`/restaurants/${r._id}`)}
                  className={`glass-card overflow-hidden cursor-pointer group flex ${viewMode === 'list' ? 'flex-row h-48' : 'flex-col'}`}>
                  <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-2/5 h-full' : 'h-52 w-full'}`}>
                    <img src={r.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'}
                      alt={r.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold backdrop-blur-md border ${r.availableTables > 0 ? 'status-available' : 'status-reserved'}`}>
                        {r.availableTables > 0 ? `${r.availableTables} Available` : 'Full'}
                      </span>
                    </div>
                    <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                      <Star size={10} className="fill-warning text-warning" />
                      <span className="text-xs font-bold text-white">{r.rating || 4.5}</span>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-lg font-bold text-white group-hover:text-accent transition-colors duration-300 truncate pr-2">{r.name}</h3>
                      <span className="bg-accent/10 text-accent border border-accent/20 px-2 py-0.5 rounded text-xs font-bold shrink-0">{r.priceRange || '$$'}</span>
                    </div>
                    <p className="text-gray-500 text-sm flex items-center mb-3">
                      <MapPin size={12} className="mr-1.5 text-accent shrink-0" /> {r.location}
                    </p>
                    <p className="text-gray-600 text-xs line-clamp-2 mb-3">{r.description}</p>
                    <div className="flex gap-2 mb-auto">
                      <span className="bg-surface-2/80 text-gray-300 px-2.5 py-1 rounded-lg text-xs font-semibold">{r.cuisine}</span>
                      {r.isVeg && <span className="bg-success/10 text-success border border-success/20 px-2 py-1 rounded-lg text-xs font-semibold">Veg</span>}
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                      <span className="text-gray-600 text-xs flex items-center gap-1"><Clock size={10} /> {r.openTime}-{r.closeTime}</span>
                      <span className="text-xs font-bold text-accent flex items-center gap-1 group-hover:gap-2 transition-all">Reserve <ArrowRight size={12} /></span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && restaurants.length === 0 && (
          <div className="text-center py-24 glass-card mt-6">
            <Search size={40} className="mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No restaurants found</h3>
            <p className="text-gray-500">Try adjusting your search or filters.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Restaurants;
