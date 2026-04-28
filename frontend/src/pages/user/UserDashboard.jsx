import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Utensils, CalendarCheck, MapPin, Clock, Users, Download, XCircle, ArrowLeft, Ticket } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import useStore from '../../store/useStore';
import Navbar from '../../components/Navbar';
import API from '../../config/api';

const UserDashboard = () => {
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetch(`${API}/bookings/mybookings`, { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(data => { setBookings(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await fetch(`${API}/bookings/${id}/cancel`, { method: 'PUT', headers: getAuthHeaders() });
      setBookings(bookings.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
    } catch {}
  };

  const upcoming = bookings.filter(b => b.status === 'confirmed' && new Date(b.date) >= new Date());
  const past = bookings.filter(b => b.status !== 'confirmed' || new Date(b.date) < new Date());

  return (
    <div className="min-h-screen bg-background text-white font-sans">
      <Navbar />
      <div className="pt-28 pb-16 px-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-white transition-colors"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="text-3xl font-extrabold">My Bookings</h1>
            <p className="text-gray-500 text-sm font-medium mt-1">{bookings.length} total reservations</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-accent/20 border-t-accent rounded-full animate-spin" /></div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-24 glass-card">
            <Ticket size={48} className="mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No bookings yet</h3>
            <p className="text-gray-500 mb-6">Start exploring restaurants and make your first reservation!</p>
            <button onClick={() => navigate('/restaurants')} className="btn-primary px-6 py-3">Browse Restaurants</button>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="mb-10">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><CalendarCheck size={18} className="text-accent" /> Upcoming</h2>
                <div className="space-y-4">
                  {upcoming.map(b => (
                    <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="glass-card p-6 hover:translate-y-0 border-l-4 border-accent">
                      <div className="flex flex-col sm:flex-row gap-6">
                        <div className="p-3 bg-white rounded-xl shrink-0 self-start">
                          <QRCodeSVG value={`booking-${b._id}`} size={80} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-2">{b.restaurantId?.name || 'Restaurant'}</h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-accent" />{b.restaurantId?.location}</span>
                            <span className="flex items-center gap-1.5"><CalendarCheck size={14} />{new Date(b.date).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1.5"><Clock size={14} />{b.timeSlot}</span>
                            <span className="flex items-center gap-1.5"><Users size={14} />{b.guests || 2} guests</span>
                          </div>
                          <div className="flex items-center gap-3 mt-4">
                            <span className="text-xs font-bold px-3 py-1 rounded-lg status-available">Confirmed</span>
                            <span className="text-xs text-gray-500">Table {b.tableId?.tableNumber} • ₹{b.amount}</span>
                          </div>
                        </div>
                        <div className="flex sm:flex-col gap-2 self-start shrink-0">
                          <button onClick={() => cancelBooking(b._id)}
                            className="px-4 py-2 bg-danger/10 text-danger border border-danger/20 rounded-xl text-xs font-bold hover:bg-danger/20 transition-colors flex items-center gap-1.5">
                            <XCircle size={14} /> Cancel
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {past.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-400 mb-4">History</h2>
                <div className="space-y-3">
                  {past.map(b => (
                    <div key={b._id} className="glass-card p-5 opacity-60 hover:opacity-80 hover:translate-y-0 transition-opacity">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-base font-bold text-gray-300">{b.restaurantId?.name || 'Restaurant'}</h3>
                          <p className="text-xs text-gray-500 mt-1">{new Date(b.date).toLocaleDateString()} • {b.timeSlot} • ₹{b.amount}</p>
                        </div>
                        <span className={`text-xs font-bold px-3 py-1 rounded-lg ${b.status === 'cancelled' ? 'status-reserved' : 'status-pending'}`}>
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
