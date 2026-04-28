import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, MapPin } from 'lucide-react';

const cuisines = [
  { id: 'indian', name: 'Indian', emoji: '🍛', color: 'from-orange-500 to-red-500', desc: 'Rich curries, aromatic spices, and tandoori perfection' },
  { id: 'italian', name: 'Italian', emoji: '🍝', color: 'from-green-500 to-emerald-500', desc: 'Hand-crafted pasta, wood-fired pizza, and fine wines' },
  { id: 'japanese', name: 'Japanese', emoji: '🍣', color: 'from-pink-500 to-rose-500', desc: 'Fresh sushi, ramen bowls, and zen-inspired dining' },
  { id: 'fusion', name: 'Fusion', emoji: '🍽️', color: 'from-violet-500 to-purple-500', desc: 'Creative blends of global culinary traditions' },
  { id: 'seafood', name: 'Seafood', emoji: '🦐', color: 'from-cyan-500 to-blue-500', desc: 'Ocean-fresh catches and coastal specialties' },
  { id: 'vegan', name: 'Vegan', emoji: '🥗', color: 'from-lime-500 to-green-500', desc: 'Plant-powered gourmet meals for conscious dining' },
];

const CuisineExplorer = ({ restaurants = [] }) => {
  const [active, setActive] = useState(null);
  const navigate = useNavigate();

  const filtered = active ? restaurants.filter(r => r.cuisine?.toLowerCase() === active) : [];

  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-semibold mb-5">
            🌍 Explore Cuisines
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
            A World of <span className="gradient-text">Flavors</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">Click a cuisine to discover matching restaurants from our partner network.</p>
        </div>

        {/* Cuisine pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {cuisines.map((c) => (
            <motion.button
              key={c.id}
              onClick={() => setActive(active === c.id ? null : c.id)}
              whileHover={{ scale: 1.08, y: -3 }}
              whileTap={{ scale: 0.95 }}
              className={`relative px-6 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 flex items-center gap-3 group ${
                active === c.id
                  ? `bg-gradient-to-r ${c.color} text-white shadow-lg shadow-accent/20`
                  : 'bg-surface border border-white/8 text-gray-300 hover:border-white/20'
              }`}
            >
              <span className="text-xl group-hover:animate-bounce">{c.emoji}</span>
              <span>{c.name}</span>
              {active === c.id && (
                <motion.div layoutId="cuisine-dot" className="w-2 h-2 rounded-full bg-white" />
              )}
            </motion.button>
          ))}
        </div>

        {/* Active cuisine info */}
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="glass-card-shimmer border-gradient p-8 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-4xl">{cuisines.find(c => c.id === active)?.emoji}</span>
                  <div>
                    <h3 className="text-2xl font-black text-white">{cuisines.find(c => c.id === active)?.name} Cuisine</h3>
                    <p className="text-gray-400 text-sm">{cuisines.find(c => c.id === active)?.desc}</p>
                  </div>
                </div>

                {filtered.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {filtered.map((r, i) => (
                      <motion.div
                        key={r._id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => navigate(`/restaurants/${r._id}`)}
                        className="bg-surface/80 border border-white/5 rounded-xl p-4 cursor-pointer hover:border-accent/30 transition-all group flex items-center gap-4"
                      >
                        <img src={r.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=100&q=80'}
                          alt={r.name} className="w-16 h-16 rounded-xl object-cover group-hover:scale-105 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-white truncate group-hover:text-accent transition-colors">{r.name}</h4>
                          <p className="text-gray-500 text-xs flex items-center gap-1"><MapPin size={10} /> {r.location}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-warning flex items-center gap-0.5"><Star size={10} className="fill-warning" /> {r.rating}</span>
                            <span className="text-xs text-gray-600">{r.priceRange}</span>
                          </div>
                        </div>
                        <ArrowRight size={14} className="text-gray-600 group-hover:text-accent transition-colors shrink-0" />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm mt-4">No restaurants found for this cuisine yet. <button onClick={() => navigate('/restaurants')} className="text-accent font-bold">Browse all →</button></p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default CuisineExplorer;
