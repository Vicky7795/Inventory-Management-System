import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Bell,
  LogOut,
  User as UserIcon,
  Menu,
  Search,
  ChevronDown,
  X,
  Shield,
  Mail,
} from 'lucide-react';
import api from '../../api/axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const ROUTE_TITLES = [
  { prefix: '/products/', title: 'Product Details' },
  { prefix: '/products', title: 'Products' },
  { prefix: '/pos', title: 'Sales (POS)' },
  { prefix: '/sales-history', title: 'Sales History' },
  { prefix: '/inventory', title: 'Inventory' },
  { prefix: '/movements', title: 'Stock Movements' },
  { prefix: '/transfers', title: 'Stock Transfer' },
  { prefix: '/purchases', title: 'Purchases' },
  { prefix: '/warehouses', title: 'Warehouses' },
  { prefix: '/suppliers', title: 'Suppliers' },
  { prefix: '/forecast', title: 'Demand Forecast' },
  { prefix: '/alerts', title: 'Alerts' },
  { prefix: '/reports', title: 'Reports' },
  { prefix: '/users', title: 'Settings & Users' },
  { prefix: '/audit-logs', title: 'Audit Logs' },
];

const QUICK_ROUTES = [
  { label: 'Dashboard', path: '/', roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
  { label: 'Products', path: '/products', roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
  { label: 'Sales (POS)', path: '/pos', roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
  { label: 'Sales History', path: '/sales-history', roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
  { label: 'Purchases', path: '/purchases', roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
  { label: 'Inventory', path: '/inventory', roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
  { label: 'Stock Transfer', path: '/transfers', roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
  { label: 'Warehouses', path: '/warehouses', roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
  { label: 'Suppliers', path: '/suppliers', roles: ['ADMIN', 'INVENTORY_MANAGER'] },
  { label: 'Demand Forecast', path: '/forecast', roles: ['ADMIN', 'INVENTORY_MANAGER'] },
  { label: 'Reports', path: '/reports', roles: ['ADMIN', 'INVENTORY_MANAGER'] },
  { label: 'Alerts', path: '/alerts', roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF', 'SALES_STAFF'] },
  { label: 'Settings & Users', path: '/users', roles: ['ADMIN'] },
  { label: 'Audit Logs', path: '/audit-logs', roles: ['ADMIN'] },
];

export const Navbar = ({ onMobileMenuToggle }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeAlerts, setActiveAlerts] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadAlerts = async () => {
      try {
        const res = await api.get('/alerts/active');
        if (active && res.success && res.data) {
          setActiveAlerts(res.data.length);
        }
      } catch {
        // Ignore background alert fetch errors
      }
    };
    loadAlerts();
    const interval = setInterval(loadAlerts, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pageTitle =
    location.pathname === '/'
      ? 'Dashboard'
      : ROUTE_TITLES.find((r) => location.pathname.startsWith(r.prefix))?.title || 'Dashboard';

  const matchingRoutes = QUICK_ROUTES.filter(
    (item) =>
      item.roles.includes(user?.role) &&
      item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (matchingRoutes.length > 0) {
      navigate(matchingRoutes[0].path);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <>
      <header className="h-16 bg-white border-b border-[#E2E8F0] sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
        {/* Left: Mobile toggle + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMobileMenuToggle}
            aria-label="Open navigation"
            className="md:hidden p-2 -ml-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-base sm:text-lg font-semibold text-[#0F172A] tracking-tight truncate">
            {pageTitle}
          </h1>
        </div>

        {/* Right: Search + Alerts + User Avatar Dropdown */}
        <div className="flex items-center gap-3">
          {/* Global Search Bar */}
          <div ref={searchRef} className="relative hidden sm:block w-56 md:w-72">
            <form onSubmit={handleSearchSubmit}>
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search pages & modules..."
                className="w-full h-9 pl-9 pr-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-colors"
              />
            </form>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#E2E8F0] rounded-xl shadow-lg py-1.5 z-40">
                {matchingRoutes.length > 0 ? (
                  matchingRoutes.slice(0, 6).map((route) => (
                    <button
                      key={route.path}
                      type="button"
                      onClick={() => {
                        navigate(route.path);
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-[#0F172A] hover:bg-[#F8FAFC] flex items-center justify-between transition-colors"
                    >
                      <span>{route.label}</span>
                      <span className="text-xs text-[#64748B]">{route.path}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-2 text-xs text-[#64748B]">
                    No matching modules
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <Link
            to="/alerts"
            className="relative p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
            title="Alerts"
            aria-label="Alerts"
          >
            <Bell className="w-5 h-5" />
            {activeAlerts > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-[#DC2626] text-[10px] font-semibold text-white">
                {activeAlerts > 9 ? '9+' : activeAlerts}
              </span>
            )}
          </Link>

          {/* User Avatar Dropdown */}
          <div ref={dropdownRef} className="relative pl-2 border-l border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
            >
              <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-xs font-semibold">
                {initials}
              </div>
              <div className="hidden md:flex flex-col items-start text-left">
                <span className="text-xs font-semibold text-[#0F172A] leading-tight">
                  {user?.name || 'User'}
                </span>
                <span className="text-[11px] text-[#64748B] leading-tight capitalize">
                  {(user?.role || '').replace(/_/g, ' ').toLowerCase()}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 bg-white border border-[#E2E8F0] rounded-xl shadow-lg py-1.5 z-40"
              >
                <div className="px-3 py-2 border-b border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#0F172A] truncate">
                    {user?.name || 'User'}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {user?.email || ''}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    setProfileOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-[#64748B]" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-[#DC2626] hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Lightweight Profile Modal */}
      {profileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-[#0F172A]">Account Profile</h3>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile"
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-semibold">
                {initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">{user?.name || 'User'}</p>
                <p className="text-xs text-[#64748B] capitalize">
                  {(user?.role || '').replace(/_/g, ' ').toLowerCase()}
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm border-t border-[#E2E8F0] pt-4">
              <div className="flex items-center gap-2.5 text-[#64748B]">
                <Mail className="w-4 h-4 shrink-0" />
                <span className="text-[#0F172A] truncate">{user?.email || '—'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#64748B]">
                <Shield className="w-4 h-4 shrink-0" />
                <span className="text-[#0F172A]">{user?.role || '—'}</span>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="px-4 py-2 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
