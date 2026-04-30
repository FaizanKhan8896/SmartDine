import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, DollarSign, Utensils, CalendarCheck, LayoutDashboard, Settings, LogOut, CheckCircle, XCircle, Trash2, TrendingUp, Clock } from 'lucide-react';
import useStore from '../../store/useStore';
import API from '../../config/api';

const StatCard = ({ icon: Icon, label, value, color, gradient }) => (
  <motion.div whileHover={{ y: -4 }} className="glass-card p-6 hover:translate-y-0 relative overflow-hidden">
    <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 ${gradient}`} />
    <div className="flex items-center gap-4 relative z-10">
      <div className="p-3 rounded-xl bg-white/5 border border-white/8"><Icon size={22} style={{ color }} /></div>
      <div>
        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{label}</p>
        <h3 className="text-2xl font-extrabold text-white mt-1">{value}</h3>
      </div>
    </div>
  </motion.div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, getAuthHeaders } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [restaurants, setRestaurants] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [config, setConfig] = useState({ bookingAdvanceAmount: 50 });

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    const h = getAuthHeaders();
    Promise.all([
      fetch(`${API}/admin/stats`, { headers: h }).then(r => r.json()),
      fetch(`${API}/restaurants/admin/all`, { headers: h }).then(r => r.json()),
      fetch(`${API}/users`, { headers: h }).then(r => r.json()),
      fetch(`${API}/bookings/all`, { headers: h }).then(r => r.json()),
      fetch(`${API}/admin/config`, { headers: h }).then(r => r.json()),
    ]).then(([s, r, u, b, c]) => {
      setStats(s); setRestaurants(Array.isArray(r) ? r : []); setAllUsers(Array.isArray(u) ? u : []);
      setBookings(Array.isArray(b) ? b : []); if (c.bookingAdvanceAmount) setConfig(c);
    }).catch(console.error);
  }, [user]);

  const updateStatus = async (id, status) => {
    await fetch(`${API}/restaurants/${id}/status`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ status }) });
    setRestaurants(restaurants.map(r => r._id === id ? { ...r, approvalStatus: status } : r));
  };

  const updateConfig = async () => {
    await fetch(`${API}/admin/config`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(config) });
    alert('Config updated!');
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'restaurants', label: 'Restaurants', icon: Utensils },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const pending = restaurants.filter(r => r.approvalStatus === 'pending');

  return (
    <div className="min-h-screen bg-background flex text-white font-sans">
      {/* Sidebar */}
      <div className="hidden md:flex w-64 bg-surface border-r border-white/5 flex-col fixed h-full z-10">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Utensils className="text-white" size={16} />
            </div>
            <span className="text-lg font-extrabold">Admin</span>
          </Link>
        </div>
        <div className="flex flex-col gap-1 px-3 flex-1 mt-4">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === t.id ? 'bg-accent/10 text-accent' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
              <t.icon size={18} /> {t.label}
              {t.id === 'restaurants' && pending.length > 0 && <span className="ml-auto bg-warning text-black text-[10px] font-bold px-2 py-0.5 rounded-full">{pending.length}</span>}
            </button>
          ))}
        </div>
        <div className="p-3 border-t border-white/5">
          <button onClick={() => { logout(); navigate('/'); }} className="flex items-center gap-3 w-full px-4 py-3 text-danger hover:bg-danger/10 rounded-xl text-sm font-semibold transition-colors">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="md:ml-64 flex-1 p-4 sm:p-6 md:p-10 w-full max-w-full overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex justify-between items-center mb-6 pb-4 border-b border-white/5">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center shadow-lg shadow-accent/20">
              <Utensils className="text-white" size={16} />
            </div>
            <span className="text-lg font-extrabold tracking-tight">Admin<span className="text-accent">Portal</span></span>
          </Link>
          <button onClick={() => { logout(); navigate('/'); }} className="p-2 text-danger bg-danger/10 hover:bg-danger/20 rounded-lg transition-colors">
            <LogOut size={18} />
          </button>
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

        {activeTab === 'dashboard' && (
          <>
            <div className="mb-10">
              <h1 className="text-3xl font-extrabold mb-2">Platform Analytics</h1>
              <p className="text-gray-500 font-medium">Welcome back, Admin.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              <StatCard icon={Users} label="Total Users" value={stats.totalUsers || 0} color="#6366f1" gradient="bg-accent" />
              <StatCard icon={Utensils} label="Restaurants" value={stats.totalRestaurants || 0} color="#f59e0b" gradient="bg-warning" />
              <StatCard icon={CalendarCheck} label="Bookings" value={stats.totalBookings || 0} color="#10b981" gradient="bg-success" />
              <StatCard icon={DollarSign} label="Revenue" value={`₹${stats.totalRevenue || 0}`} color="#ef4444" gradient="bg-danger" />
            </div>

            {pending.length > 0 && (
              <div className="glass-card p-6 hover:translate-y-0">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Clock className="text-warning" size={18} /> Pending Approvals ({pending.length})</h2>
                <div className="space-y-3">
                  {pending.map(r => (
                    <div key={r._id} className="flex justify-between items-center p-4 rounded-xl bg-white/3 border border-white/5">
                      <div>
                        <h4 className="font-bold text-white">{r.name}</h4>
                        <p className="text-xs text-gray-500">{r.location} • {r.cuisine}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => updateStatus(r._id, 'approved')} className="px-3 py-1.5 rounded-lg text-xs font-bold status-available hover:bg-success/20 transition-colors flex items-center gap-1"><CheckCircle size={12} /> Approve</button>
                        <button onClick={() => updateStatus(r._id, 'rejected')} className="px-3 py-1.5 rounded-lg text-xs font-bold status-reserved hover:bg-danger/20 transition-colors flex items-center gap-1"><XCircle size={12} /> Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'restaurants' && (
          <>
            <h1 className="text-2xl font-extrabold mb-6">All Restaurants ({restaurants.length})</h1>
            <div className="space-y-3">
              {restaurants.map(r => (
                <div key={r._id} className="glass-card p-5 hover:translate-y-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <img src={r.images?.[0] || 'https://via.placeholder.com/60'} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-white">{r.name}</h4>
                      <p className="text-xs text-gray-500">{r.location} • {r.totalTables || 0} tables</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-lg ${r.approvalStatus === 'approved' ? 'status-available' : r.approvalStatus === 'pending' ? 'status-pending' : 'status-reserved'}`}>
                      {r.approvalStatus}
                    </span>
                    {r.approvalStatus === 'pending' && (
                      <div className="flex gap-1">
                        <button onClick={() => updateStatus(r._id, 'approved')} className="p-2 rounded-lg hover:bg-success/10 text-success"><CheckCircle size={16} /></button>
                        <button onClick={() => updateStatus(r._id, 'rejected')} className="p-2 rounded-lg hover:bg-danger/10 text-danger"><XCircle size={16} /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <>
            <h1 className="text-2xl font-extrabold mb-6">All Users ({allUsers.length})</h1>
            <div className="glass-card overflow-hidden hover:translate-y-0">
              <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[500px]">
                <thead>
                  <tr className="border-b border-white/8 text-gray-500">
                    <th className="p-4 font-bold">Name</th><th className="p-4 font-bold">Email</th><th className="p-4 font-bold">Role</th><th className="p-4 font-bold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u._id} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                      <td className="p-4 font-medium text-white">{u.name}</td>
                      <td className="p-4 text-gray-400">{u.email}</td>
                      <td className="p-4"><span className={`text-xs font-bold px-2 py-1 rounded-lg ${u.role === 'admin' ? 'bg-accent/10 text-accent' : u.role === 'restaurant' ? 'bg-warning/10 text-warning' : 'bg-white/5 text-gray-400'}`}>{u.role}</span></td>
                      <td className="p-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'bookings' && (
          <>
            <h1 className="text-2xl font-extrabold mb-6">All Bookings ({bookings.length})</h1>
            <div className="space-y-3">
              {bookings.map(b => (
                <div key={b._id} className="glass-card p-5 hover:translate-y-0 flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h4 className="font-bold text-white">{b.userId?.name || 'User'}</h4>
                    <p className="text-xs text-gray-500">{b.restaurantId?.name} • Table {b.tableId?.tableNumber} • {new Date(b.date).toLocaleDateString()} {b.timeSlot}</p>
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

        {activeTab === 'settings' && (
          <>
            <h1 className="text-2xl font-extrabold mb-6">Platform Settings</h1>
            <div className="glass-card p-8 max-w-lg hover:translate-y-0">
              <h3 className="text-lg font-bold mb-6">Booking Configuration</h3>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Advance Booking Amount (₹)</label>
                  <input type="number" value={config.bookingAdvanceAmount} onChange={e => setConfig({ ...config, bookingAdvanceAmount: Number(e.target.value) })}
                    className="input-field pl-4 py-3 text-sm" />
                </div>
                <button onClick={updateConfig} className="btn-primary px-6 py-3 text-sm">Save Changes</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
