import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, LogOut, User as UserIcon, Menu } from 'lucide-react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

export const Navbar = ({ onMobileMenuToggle }) => {
  const { user, logout } = useAuth();
  const [activeAlerts, setActiveAlerts] = useState(0);

  useEffect(() => {
    fetchActiveAlerts();
    const interval = setInterval(fetchActiveAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchActiveAlerts = async () => {
    try {
      const res = await api.get('/alerts/active');
      if (res.success && res.data) {
        setActiveAlerts(res.data.length);
      }
    } catch (err) {
      // Ignore background alert fetch errors
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'INVENTORY_MANAGER': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'SALES_STAFF': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'WAREHOUSE_STAFF': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3 sm:px-6 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-xl font-bold tracking-tight text-slate-800">
          Stock<span className="text-sky-600">Sense</span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Alert Notifications Link */}
        <Link
          to="/alerts"
          className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          title="Alert Center"
        >
          <Bell className="w-5 h-5" />
          {activeAlerts > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
              {activeAlerts > 9 ? '9+' : activeAlerts}
            </span>
          )}
        </Link>

        {/* User Info & Role Badge */}
        <div className="hidden sm:flex items-center gap-3 border-l border-slate-200 pl-4">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-800 leading-none">{user?.name}</span>
            <span className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${getRoleBadgeColor(user?.role)}`}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors"
          title="Logout"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};
