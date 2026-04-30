import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Utensils, CalendarCheck, Clock, Users, Plus, Trash2, LogOut, LayoutDashboard, Table2, Settings, MapPin } from 'lucide-react';
import useStore from '../../store/useStore';
import API from '../../config/api';

const RestaurantDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, getAuthHeaders } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRest, setSelectedRest] = useState(null);
  const [tables, setTables] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newTable, setNewTable] = useState({ tableNumber: '', capacity: 2 });
  const [showAddForm, setShowAddForm] = useState(false);

  // Registration form
  const [regForm, setRegForm] = useState({ name: '', location: '', description: '', cuisine: '', priceRange: '$$', tags: '', phone: '', images: '' });
  const [regMsg, setRegMsg] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'restaurant') { navigate('/login'); return; }
    fetch(`${API}/restaurants/owner/my`, { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(data => {
        const arr = Array.isArray(data) ? data : [];
        setRestaurants(arr);
        if (arr.length > 0) setSelectedRest(arr[0]);
      }).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!selectedRest) return;
    fetch(`${API}/tables/${selectedRest._id}`, { headers: getAuthHeaders() })
      .then(r => r.json()).then(d => setTables(Array.isArray(d) ? d : [])).catch(() => {});
    fetch(`${API}/bookings/restaurant/${selectedRest._id}`, { headers: getAuthHeaders() })
      .then(r => r.json()).then(d => setBookings(Array.isArray(d) ? d : [])).catch(() => {});
  }, [selectedRest]);

  const addTable = async () => {
    if (!newTable.tableNumber) return;
    const res = await fetch(`${API}/tables/${selectedRest._id}`, {
      method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(newTable),
    });
    if (res.ok) {
      const t = await res.json();
      setTables([...tables, t]);
      setNewTable({ tableNumber: '', capacity: 2 });
      setShowAddForm(false);
    }
  };

  const deleteTable = async (id) => {
    await fetch(`${API}/tables/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    setTables(tables.filter(t => t._id !== id));
  };

  const registerRestaurant = async (e) => {
    e.preventDefault();
    setRegMsg('');
    try {
      const payload = {
        ...regForm,
        tags: regForm.tags.split(',').map(t => t.trim()).filter(Boolean),
        images: regForm.images.split(',').map(t => t.trim()).filter(Boolean),
      };
      const res = await fetch(`${API}/restaurants`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload) });
      if (res.ok) {
        const data = await res.json();
        setRestaurants([...restaurants, data]);
        setSelectedRest(data);
        setRegMsg('Restaurant submitted for approval!');
        setRegForm({ name: '', location: '', description: '', cuisine: '', priceRange: '$$', tags: '', phone: '', images: '' });
      } else {
        const d = await res.json();
        setRegMsg(d.message || 'Failed');
      }
    } catch { setRegMsg('Server error'); }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tables', label: 'Tables', icon: Table2 },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'register', label: 'Add New', icon: Plus },
  ];

  const todayBookings = bookings.filter(b => {
    const bd = new Date(b.date).toDateString();
    return bd === new Date().toDateString() && b.status === 'confirmed';
  });

  return (
    <div className="min-h-screen bg-background flex text-white font-sans">
      {/* Sidebar */}
      <div className="hidden md:flex w-64 bg-surface border-r border-white/5 flex-col fixed h-full z-10">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Utensils className="text-white" size={16} />
            </div>
            <span className="text-lg font-extrabold">Restaurant</span>
          </Link>
        </div>

        {restaurants.length > 1 && (
          <div className="px-3 mb-4">
            <select value={selectedRest?._id || ''} onChange={e => setSelectedRest(restaurants.find(r => r._id === e.target.value))}
              className="w-full input-field pl-3 py-2.5 text-xs">
              {restaurants.map(r => <option key={r._id} value={r._id} className="bg-surface">{r.name}</option>)}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1 px-3 flex-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === t.id ? 'bg-accent/10 text-accent' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
              <t.icon size={18} /> {t.label}
            </button>
          ))}
        </div>
        <div className="p-3 border-t border-white/5">
          <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-3 w-full px-4 py-3 text-danger hover:bg-danger/10 rounded-xl text-sm font-semibold">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="md:ml-64 flex-1 p-4 sm:p-6 md:p-10 w-full max-w-full overflow-hidden">
        {/* Mobile Header & Restaurant Selector */}
        <div className="md:hidden flex flex-col gap-4 mb-6 pb-4 border-b border-white/5">
          <div className="flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-lg shadow-accent/20">
                <Utensils className="text-white" size={16} />
              </div>
              <span className="text-lg font-extrabold tracking-tight">Partner<span className="text-accent">Portal</span></span>
            </Link>
            <button onClick={() => { logout(); navigate('/'); }} className="p-2 text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-colors">
              <LogOut size={18} />
            </button>
          </div>
          {restaurants.length > 1 && (
            <select value={selectedRest?._id || ''} onChange={e => setSelectedRest(restaurants.find(r => r._id === e.target.value))}
              className="w-full input-field pl-3 py-2.5 text-xs bg-surface/50">
              {restaurants.map(r => <option key={r._id} value={r._id} className="bg-surface text-white">{r.name}</option>)}
            </select>
          )}
        </div>

        {/* Mobile tabs */}
        <div className="md:hidden flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${activeTab === t.id ? 'bg-accent text-white' : 'bg-surface text-gray-400'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {!selectedRest && activeTab !== 'register' ? (
          <div className="text-center py-24 glass-card">
            <Utensils size={48} className="mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Restaurant Yet</h3>
            <p className="text-gray-500 mb-6">Register your restaurant to get started.</p>
            <button onClick={() => setActiveTab('register')} className="btn-primary px-6 py-3">Register Restaurant</button>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && selectedRest && (
              <>
                <div className="mb-8">
                  <h1 className="text-3xl font-extrabold mb-2">{selectedRest.name}</h1>
                  <p className="text-gray-500 font-medium flex items-center gap-2"><MapPin size={14} /> {selectedRest.location}</p>
                  <span className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-lg ${selectedRest.approvalStatus === 'approved' ? 'status-available' : selectedRest.approvalStatus === 'pending' ? 'status-pending' : 'status-reserved'}`}>
                    {selectedRest.approvalStatus}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                  <div className="glass-card p-6 border-l-4 border-accent hover:translate-y-0">
                    <p className="text-gray-500 text-xs font-bold uppercase">Today's Bookings</p>
                    <h3 className="text-3xl font-extrabold mt-2">{todayBookings.length}</h3>
                  </div>
                  <div className="glass-card p-6 border-l-4 border-success hover:translate-y-0">
                    <p className="text-gray-500 text-xs font-bold uppercase">Available Tables</p>
                    <h3 className="text-3xl font-extrabold mt-2">{selectedRest.availableTables || tables.filter(t => t.status === 'available').length}</h3>
                  </div>
                  <div className="glass-card p-6 border-l-4 border-warning hover:translate-y-0">
                    <p className="text-gray-500 text-xs font-bold uppercase">Total Tables</p>
                    <h3 className="text-3xl font-extrabold mt-2">{tables.length}</h3>
                  </div>
                </div>

                <div className="glass-card p-6 hover:translate-y-0">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold">Recent Bookings</h2>
                    <div className="flex items-center gap-2 text-xs text-accent font-bold"><span className="w-2 h-2 rounded-full bg-accent animate-pulse" /> Live</div>
                  </div>
                  {bookings.slice(0, 5).map(b => (
                    <div key={b._id} className="flex justify-between items-center p-4 rounded-xl border border-white/5 bg-white/2 mb-2 last:mb-0">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent text-xs font-bold">{b.tableId?.tableNumber || '?'}</div>
                        <div>
                          <h4 className="font-bold text-white text-sm">{b.userId?.name || 'Guest'}</h4>
                          <p className="text-xs text-gray-500"><Clock size={10} className="inline mr-1" />{b.timeSlot} • <Users size={10} className="inline mr-1" />{b.guests || 2} guests</p>
                        </div>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${b.status === 'confirmed' ? 'status-available' : b.status === 'cancelled' ? 'status-reserved' : 'status-pending'}`}>{b.status}</span>
                    </div>
                  ))}
                  {bookings.length === 0 && <p className="text-gray-500 text-center py-6 text-sm">No bookings yet.</p>}
                </div>
              </>
            )}

            {activeTab === 'tables' && selectedRest && (
              <>
                <div className="flex justify-between items-center mb-8">
                  <h1 className="text-2xl font-extrabold">Manage Tables</h1>
                  <button onClick={() => setShowAddForm(!showAddForm)} className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
                    <Plus size={16} /> Add Table
                  </button>
                </div>
                {showAddForm && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6 hover:translate-y-0">
                    <div className="flex gap-4 items-end flex-wrap">
                      <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-bold text-gray-400 mb-2">Table Number</label>
                        <input value={newTable.tableNumber} onChange={e => setNewTable({ ...newTable, tableNumber: e.target.value })} placeholder="T-07" className="input-field pl-3 py-2.5 text-sm" />
                      </div>
                      <div className="flex-1 min-w-[120px]">
                        <label className="block text-xs font-bold text-gray-400 mb-2">Capacity</label>
                        <input type="number" min="1" max="20" value={newTable.capacity} onChange={e => setNewTable({ ...newTable, capacity: Number(e.target.value) })} className="input-field pl-3 py-2.5 text-sm" />
                      </div>
                      <button onClick={addTable} className="btn-primary px-6 py-2.5 text-sm">Add</button>
                    </div>
                  </motion.div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {tables.map(t => (
                    <div key={t._id} className={`glass-card p-5 text-center hover:translate-y-0 relative group ${t.status === 'available' ? 'border-success/20' : 'border-danger/20'}`}>
                      <button onClick={() => deleteTable(t._id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-danger hover:bg-danger/10 p-1 rounded transition-all"><Trash2 size={12} /></button>
                      <p className="text-xl font-extrabold text-white">{t.tableNumber}</p>
                      <p className="text-xs text-gray-500 mt-1">{t.capacity} seats</p>
                      <span className={`inline-block mt-3 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${t.status === 'available' ? 'status-available' : 'status-reserved'}`}>{t.status}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'bookings' && (
              <>
                <h1 className="text-2xl font-extrabold mb-6">All Bookings ({bookings.length})</h1>
                <div className="space-y-3">
                  {bookings.map(b => (
                    <div key={b._id} className="glass-card p-5 hover:translate-y-0 flex justify-between items-center flex-wrap gap-3">
                      <div>
                        <h4 className="font-bold text-white">{b.userId?.name || 'Guest'}</h4>
                        <p className="text-xs text-gray-500 mt-1">{new Date(b.date).toLocaleDateString()} • {b.timeSlot} • Table {b.tableId?.tableNumber} • {b.guests || 2} guests</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-white">₹{b.amount}</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-lg ${b.status === 'confirmed' ? 'status-available' : b.status === 'cancelled' ? 'status-reserved' : 'status-pending'}`}>{b.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'register' && (
          <>
            <h1 className="text-2xl font-extrabold mb-6">Register New Restaurant</h1>
            {regMsg && <div className={`px-4 py-3 rounded-xl mb-6 text-sm font-bold ${regMsg.includes('approval') ? 'bg-success/10 border border-success/30 text-success' : 'bg-danger/10 border border-danger/30 text-danger'}`}>{regMsg}</div>}
            <form onSubmit={registerRestaurant} className="glass-card p-8 max-w-2xl hover:translate-y-0 space-y-5">
              {[
                { key: 'name', label: 'Restaurant Name', placeholder: 'The Velvet Lounge' },
                { key: 'location', label: 'Location', placeholder: 'Downtown District, 124 Grand Ave' },
                { key: 'cuisine', label: 'Cuisine Type', placeholder: 'Italian, Indian, Japanese...' },
                { key: 'phone', label: 'Contact Phone', placeholder: '+1 (555) 123-4567' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">{f.label}</label>
                  <input required={f.key !== 'phone'} value={regForm[f.key]} onChange={e => setRegForm({ ...regForm, [f.key]: e.target.value })} placeholder={f.placeholder} className="input-field pl-4 py-3 text-sm" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Description</label>
                <textarea required value={regForm.description} onChange={e => setRegForm({ ...regForm, description: e.target.value })} placeholder="Describe your restaurant..." className="input-field pl-4 py-3 text-sm h-24 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Tags (comma separated)</label>
                <input value={regForm.tags} onChange={e => setRegForm({ ...regForm, tags: e.target.value })} placeholder="Fine Dining, Wine, Outdoor" className="input-field pl-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Image URLs (comma separated)</label>
                <input value={regForm.images} onChange={e => setRegForm({ ...regForm, images: e.target.value })} placeholder="https://..." className="input-field pl-4 py-3 text-sm" />
              </div>
              <button type="submit" className="btn-primary px-8 py-3 text-sm">Submit for Approval</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default RestaurantDashboard;
