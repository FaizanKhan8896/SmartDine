import { create } from 'zustand';
import API from '../config/api';

const useStore = create((set, get) => ({
  // Auth
  user: JSON.parse(localStorage.getItem('userInfo')) || null,
  
  login: async (email, password) => {
    const res = await fetch(`${API}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    localStorage.setItem('userInfo', JSON.stringify(data));
    set({ user: data });
    return data;
  },

  register: async (formData) => {
    const res = await fetch(`${API}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    localStorage.setItem('userInfo', JSON.stringify(data));
    set({ user: data });
    return data;
  },

  logout: () => {
    localStorage.removeItem('userInfo');
    set({ user: null });
  },

  getAuthHeaders: () => {
    const user = get().user;
    return user?.token ? { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  },
}));

export default useStore;
