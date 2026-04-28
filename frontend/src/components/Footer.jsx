import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, ArrowUpRight } from 'lucide-react';

const Footer = () => (
  <footer className="relative bg-surface border-t border-white/5 pt-20 pb-8 font-sans overflow-hidden">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
        <div className="md:col-span-4">
          <Link to="/" className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <Utensils className="text-white" size={18} />
            </div>
            <span className="text-xl font-extrabold text-white">Smart<span className="gradient-text">Dine</span></span>
          </Link>
          <p className="text-gray-500 text-sm leading-relaxed mb-6 max-w-xs">
            The premier reservation platform connecting diners with extraordinary culinary experiences worldwide.
          </p>
          <div className="flex gap-3">
            {['instagram', 'twitter', 'facebook'].map(s => (
              <a key={s} href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/10 hover:border-white/10 transition-all">
                <span className="text-xs font-bold uppercase">{s.charAt(0)}</span>
              </a>
            ))}
          </div>
        </div>
        {[
          { title: 'Discover', links: [{ to: '/restaurants', label: 'All Restaurants' }, { label: 'Top Rated' }, { label: 'New Arrivals' }, { label: 'Collections' }] },
          { title: 'Platform', links: [{ label: 'About Us' }, { label: 'Careers' }, { label: 'Press' }, { label: 'Contact' }] },
          { title: 'Partner', links: [{ to: '/partner', label: 'Add Restaurant' }, { label: 'Dashboard' }, { label: 'Solutions' }, { label: 'Pricing' }] },
        ].map(col => (
          <div key={col.title} className="md:col-span-2">
            <h4 className="font-bold text-white mb-5 text-sm uppercase tracking-wider">{col.title}</h4>
            <ul className="space-y-3">
              {col.links.map(l => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className="text-gray-500 hover:text-white transition-colors text-sm flex items-center gap-1 group">
                      {l.label} <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ) : (
                    <a href="#" className="text-gray-500 hover:text-white transition-colors text-sm">{l.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-gray-600 text-sm">&copy; {new Date().getFullYear()} SmartDine Inc. All rights reserved.</p>
        <div className="flex gap-6 text-sm text-gray-600">
          <a href="#" className="hover:text-gray-300 transition-colors">Privacy</a>
          <a href="#" className="hover:text-gray-300 transition-colors">Terms</a>
          <a href="#" className="hover:text-gray-300 transition-colors">Cookies</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
