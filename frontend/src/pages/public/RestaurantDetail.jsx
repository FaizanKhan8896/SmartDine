import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Star, Clock, Phone, Calendar, Users, Check, Info, ShieldCheck, CreditCard, ArrowLeft, ChevronLeft, ChevronRight, Globe, Send, Bot } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import useStore from '../../store/useStore';
import API from '../../config/api';

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useStore();
  const [restaurant, setRestaurant] = useState(null);
  const [tables, setTables] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');
  const [imgIdx, setImgIdx] = useState(0);
  const [bookingAmount, setBookingAmount] = useState(50);

  // Booking state
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [selectedTable, setSelectedTable] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Review state
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSentiment, setReviewSentiment] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${API}/restaurants/${id}`).then(r => r.json()),
      fetch(`${API}/tables/${id}`).then(r => r.json()),
      fetch(`${API}/admin/public-config`).then(r => r.json()),
      fetch(`${API}/reviews/${id}`).then(r => r.json()),
    ]).then(([rest, tabs, cfg, revs]) => {
      setRestaurant(rest);
      setTables(Array.isArray(tabs) ? tabs : []);
      if (cfg.bookingAdvanceAmount) setBookingAmount(cfg.bookingAdvanceAmount);
      setReviews(Array.isArray(revs) ? revs : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (date && timeSlot) {
      fetch(`${API}/tables/${id}?date=${date}&timeSlot=${timeSlot}`)
        .then(r => r.json()).then(data => setTables(Array.isArray(data) ? data : [])).catch(() => {});
    }
  }, [date, timeSlot, id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!user) { setError('Please log in to book.'); setTimeout(() => navigate('/login'), 1500); return; }
    if (!selectedTable) { setError('Please select a table.'); return; }
    if (!date) { setError('Please select a date.'); return; }
    setIsBooking(true);
    try {
      const res = await fetch(`${API}/bookings`, {
        method: 'POST', headers: getAuthHeaders(),
        body: JSON.stringify({ restaurantId: id, tableId: selectedTable, date, timeSlot, amount: bookingAmount, guests }),
      });
      const data = await res.json();
      if (res.ok) { setSuccess('Booking confirmed! Redirecting...'); setTimeout(() => navigate('/my-bookings'), 2000); }
      else { setError(data.message || 'Booking failed'); }
    } catch { setError('Server error.'); }
    setIsBooking(false);
  };

  // Analyze sentiment before submitting review
  const analyzeAndSubmitReview = async () => {
    if (!reviewText.trim() || !user) return;
    setSubmittingReview(true);
    let sentiment = '';
    try {
      const sentRes = await fetch(`${API}/ai/sentiment`, {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ text: reviewText }),
      });
      const sentData = await sentRes.json();
      sentiment = sentData.sentiment || '';
      setReviewSentiment(sentiment);
    } catch { }

    try {
      const res = await fetch(`${API}/reviews/${id}`, {
        method: 'POST', headers: getAuthHeaders(),
        body: JSON.stringify({ rating: reviewRating, comment: reviewText, aiSentiment: sentiment }),
      });
      if (res.ok) {
        const newReview = await res.json();
        setReviews([newReview, ...reviews]);
        setReviewText(''); setReviewRating(5); setReviewSentiment('');
      }
    } catch { }
    setSubmittingReview(false);
  };

  const timeSlots = ['12:00', '13:00', '14:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  const availTables = tables.filter(t => (t.dynamicStatus || t.status) === 'available');

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" /></div>;
  if (!restaurant) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-center"><h2 className="text-2xl font-bold text-white mb-4">Restaurant not found</h2><button onClick={() => navigate('/restaurants')} className="btn-primary">Browse Restaurants</button></div></div>;

  const images = restaurant.images?.length ? restaurant.images : ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'];
  const sentimentColor = { positive: 'text-success', neutral: 'text-warning', negative: 'text-danger' };

  return (
    <div className="min-h-screen bg-background text-white font-sans">
      <Navbar />

      {/* Hero Gallery */}
      <div className="relative pt-20 w-full h-[40vh] sm:h-[55vh] min-h-[300px] sm:min-h-[450px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10" />
        <img src={images[imgIdx]} alt={restaurant.name} className="w-full h-full object-cover opacity-60 scale-105" />
        {images.length > 1 && (
          <div className="absolute bottom-8 right-8 z-20 flex gap-2">
            <button onClick={() => setImgIdx(i => i > 0 ? i - 1 : images.length - 1)} className="w-10 h-10 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/10"><ChevronLeft size={18} /></button>
            <button onClick={() => setImgIdx(i => (i + 1) % images.length)} className="w-10 h-10 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-white/10"><ChevronRight size={18} /></button>
          </div>
        )}
        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="absolute bottom-8 left-8 z-20 hidden sm:flex gap-2">
            {images.map((img, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${imgIdx === i ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="absolute bottom-0 left-0 w-full z-20 pb-10">
          <div className="max-w-7xl mx-auto px-6">
            <button onClick={() => navigate('/restaurants')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium mb-4 transition-colors"><ArrowLeft size={16} /> Back to restaurants</button>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-lg text-sm font-bold text-white">{restaurant.cuisine}</span>
              <span className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-lg text-sm font-bold text-white">{restaurant.priceRange}</span>
              {restaurant.isVeg && <span className="bg-success/20 backdrop-blur-md border border-success/30 px-3 py-1 rounded-lg text-sm font-bold text-success">Veg Friendly</span>}
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-6xl font-black text-white mb-3 tracking-tight">{restaurant.name}</h1>
            <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-1.5 sm:gap-6 text-xs sm:text-base font-medium text-gray-300">
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-accent" /> {restaurant.location}</span>
              <span className="flex items-center gap-1.5"><Star size={14} className="fill-warning text-warning" /> {restaurant.rating} ({restaurant.numReviews} reviews)</span>
              <span className="flex items-center gap-1.5"><Clock size={14} className="text-accent" /> {restaurant.openTime || '11:00'} - {restaurant.closeTime || '23:00'}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col lg:flex-row gap-8 lg:gap-10 relative z-20">
        {/* Left */}
        <div className="w-full lg:w-2/3">
          <div className="flex gap-6 border-b border-white/8 mb-8 overflow-x-auto no-scrollbar">
            {['about', 'tables', 'reviews', 'gallery'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-4 text-base font-bold tracking-wide transition-all relative whitespace-nowrap ${activeTab === tab ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'reviews' && <span className="ml-1.5 text-xs text-gray-600">({reviews.length})</span>}
                {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-accent to-accent-2 rounded-t-full" />}
              </button>
            ))}
          </div>

          {activeTab === 'about' && (
            <div>
              <p className="text-gray-300 text-lg leading-relaxed mb-10 font-medium">{restaurant.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-7 hover:translate-y-0">
                  <h4 className="font-bold text-white text-lg mb-5 flex items-center gap-3"><Info className="text-accent" size={20} /> Information</h4>
                  <ul className="space-y-5">
                    <li className="flex items-start gap-4 text-gray-300 font-medium"><div className="p-2 bg-accent/10 rounded-xl"><Clock size={16} className="text-accent" /></div><div><p className="text-white font-bold mb-0.5">Hours</p><p className="text-sm">{restaurant.openTime || '11:00'} AM - {restaurant.closeTime || '11:00'} PM</p></div></li>
                    <li className="flex items-start gap-4 text-gray-300 font-medium"><div className="p-2 bg-accent-2/10 rounded-xl"><Phone size={16} className="text-accent-2" /></div><div><p className="text-white font-bold mb-0.5">Contact</p><p className="text-sm">{restaurant.phone || '+1 (555) 123-4567'}</p></div></li>
                    <li className="flex items-start gap-4 text-gray-300 font-medium"><div className="p-2 bg-success/10 rounded-xl"><Users size={16} className="text-success" /></div><div><p className="text-white font-bold mb-0.5">Capacity</p><p className="text-sm">{restaurant.totalTables || tables.length} tables available</p></div></li>
                  </ul>
                </div>
                <div className="glass-card p-7 hover:translate-y-0">
                  <h4 className="font-bold text-white text-lg mb-5 flex items-center gap-3"><ShieldCheck className="text-success" size={20} /> Highlights</h4>
                  <ul className="space-y-3">
                    {(restaurant.tags || []).map((tag, i) => (
                      <li key={i} className="flex items-center text-gray-300 font-medium gap-3"><div className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center border border-success/30"><Check size={10} className="text-success" /></div>{tag}</li>
                    ))}
                    <li className="flex items-center text-gray-300 font-medium gap-3"><div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30"><Star size={10} className="text-accent" /></div>SmartDine Verified</li>
                  </ul>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                {[
                  { label: 'Rating', value: `${restaurant.rating}★`, color: 'border-warning/30' },
                  { label: 'Reviews', value: restaurant.numReviews, color: 'border-accent/30' },
                  { label: 'Tables', value: tables.length, color: 'border-success/30' },
                ].map((s, i) => (
                  <div key={i} className={`glass-card p-4 text-center hover:translate-y-0 border-t-2 ${s.color}`}>
                    <p className="text-2xl font-black text-white">{s.value}</p>
                    <p className="text-xs text-gray-500 font-semibold uppercase mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div>
              <h3 className="text-xl font-bold mb-2">Table Availability</h3>
              <p className="text-sm text-gray-500 mb-6">{date ? `Showing availability for ${date} at ${timeSlot}` : 'Select a date and time in the booking widget to check live availability →'}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {tables.map(t => {
                  const status = t.dynamicStatus || t.status;
                  return (
                    <div key={t._id} className={`p-5 rounded-xl border text-center transition-all ${status === 'available' ? 'border-success/30 bg-success/5 hover:bg-success/10' : 'border-danger/30 bg-danger/5 opacity-60'}`}>
                      <p className="text-xl font-bold text-white">{t.tableNumber}</p>
                      <p className="text-xs text-gray-400 mt-1">{t.capacity} seats</p>
                      <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${status === 'available' ? 'status-available' : 'status-reserved'}`}>{status}</span>
                    </div>
                  );
                })}
              </div>
              {tables.length === 0 && <p className="text-gray-500 text-center py-8">No tables configured yet.</p>}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              {/* Write Review */}
              {user && (
                <div className="glass-card p-6 mb-8 hover:translate-y-0">
                  <h4 className="font-bold text-white mb-4">Write a Review</h4>
                  <div className="flex gap-1 mb-4">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} onClick={() => setReviewRating(s)}><Star size={20} className={s <= reviewRating ? 'fill-warning text-warning' : 'text-gray-600'} /></button>
                    ))}
                  </div>
                  <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="Share your dining experience..." className="input-field pl-4 py-3 h-24 resize-none text-sm mb-3" />
                  {reviewSentiment && (
                    <div className="flex items-center gap-2 mb-3"><Bot size={14} className="text-accent" /><span className={`text-xs font-bold ${sentimentColor[reviewSentiment] || 'text-gray-400'}`}>AI Sentiment: {reviewSentiment}</span></div>
                  )}
                  <button onClick={analyzeAndSubmitReview} disabled={submittingReview || !reviewText.trim()} className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2 disabled:opacity-40">
                    {submittingReview ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send size={14} /> Submit Review</>}
                  </button>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((r, i) => (
                    <div key={r._id || i} className="glass-card p-5 hover:translate-y-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center text-white text-sm font-bold">{r.userId?.name?.charAt(0) || '?'}</div>
                          <div><p className="font-bold text-white text-sm">{r.userId?.name || 'Anonymous'}</p><p className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</p></div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">{Array.from({ length: r.rating }).map((_, j) => <Star key={j} size={12} className="fill-warning text-warning" />)}</div>
                          {r.aiSentiment && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 ${sentimentColor[r.aiSentiment] || 'text-gray-400'}`}>{r.aiSentiment}</span>}
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 glass-card hover:translate-y-0">
                  <Star size={40} className="mx-auto text-gray-600 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">No Reviews Yet</h3>
                  <p className="text-gray-500">{user ? 'Be the first to share your experience!' : 'Log in to write a review.'}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((img, i) => (
                <motion.div key={i} whileHover={{ scale: 1.03 }} className="h-48 rounded-xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/15 transition-all">
                  <img src={img} alt={`${restaurant.name} ${i + 1}`} className="w-full h-full object-cover" />
                </motion.div>
              ))}
              {images.length < 3 && Array.from({ length: 3 - images.length }).map((_, i) => (
                <div key={i} className="h-48 rounded-xl bg-surface-2 border border-white/5 flex items-center justify-center"><Globe size={24} className="text-gray-700" /></div>
              ))}
            </div>
          )}
        </div>

        {/* Right - Booking Widget */}
        <div className="w-full lg:w-1/3">
          <div className="glass-card sticky top-28 overflow-hidden hover:translate-y-0">
            <div className="bg-gradient-to-r from-accent to-accent-2 p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-x-10 -translate-y-10" />
              <h3 className="text-xl font-extrabold text-white relative z-10">Reserve Table</h3>
              <p className="text-indigo-100 text-sm font-medium relative z-10 mt-1">Instant confirmation</p>
            </div>
            <div className="p-6">
              {error && <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded-xl mb-4 text-sm font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-danger animate-pulse" />{error}</div>}
              {success && <div className="bg-success/10 border border-success/30 text-success px-4 py-3 rounded-xl mb-4 text-sm font-bold flex items-center gap-2"><Check size={14} />{success}</div>}

              <form onSubmit={handleBooking} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Date</label>
                  <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-accent" size={16} /><input type="date" required value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="input-field pl-10 py-3 text-sm [color-scheme:dark]" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Time</label>
                    <select value={timeSlot} onChange={e => setTimeSlot(e.target.value)} className="input-field pl-3 py-3 text-sm appearance-none cursor-pointer">
                      {timeSlots.map(t => <option key={t} value={t} className="bg-surface">{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Guests</label>
                    <div className="relative"><Users className="absolute left-3 top-1/2 -translate-y-1/2 text-accent" size={14} /><select value={guests} onChange={e => setGuests(Number(e.target.value))} className="input-field pl-9 py-3 text-sm appearance-none cursor-pointer">{[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n} className="bg-surface">{n}</option>)}</select></div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Select Table ({availTables.length} available)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {availTables.map(t => (
                      <button key={t._id} type="button" onClick={() => setSelectedTable(t._id)} className={`p-3 rounded-xl border text-center transition-all ${selectedTable === t._id ? 'border-accent bg-accent/10 text-accent' : 'border-white/8 bg-white/3 text-gray-400 hover:border-white/15'}`}>
                        <p className="text-sm font-bold">{t.tableNumber}</p><p className="text-[10px] mt-0.5">{t.capacity} seats</p>
                      </button>
                    ))}
                  </div>
                  {availTables.length === 0 && date && <p className="text-danger text-xs mt-2">No tables available for this slot</p>}
                </div>
                <div className="bg-accent/5 rounded-xl p-4 border border-accent/10 flex items-start gap-3">
                  <CreditCard className="text-accent mt-0.5 shrink-0" size={16} /><div><p className="text-sm font-bold text-white">Reservation Fee: ₹{bookingAmount}</p><p className="text-xs text-gray-500 mt-0.5">Deducted from your final bill</p></div>
                </div>
                <button type="submit" disabled={isBooking || !selectedTable || !date} className="w-full btn-primary py-4 text-base flex justify-center items-center disabled:opacity-40 disabled:cursor-not-allowed">
                  {isBooking ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirm Booking'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <div className="pb-20 sm:pb-0" />
      <Footer />
    </div>
  );
};

export default RestaurantDetail;
