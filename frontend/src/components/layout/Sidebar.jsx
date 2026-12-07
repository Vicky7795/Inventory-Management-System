import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Receipt,
  Truck,
  Users,
  Warehouse,
  LineChart,
  Bell,
  FileText,
  ShieldCheck,
  X,
  ArrowLeftRight,
  Layers,
  LogOut,
  Settings,
} from 'lucide-react';

export const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const { user, logout } = useAuth();
  const role = user?.role;

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
    { label: 'Products', path: '/products', icon: Package, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
    { label: 'Sales (POS)', path: '/pos', icon: ShoppingCart, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
    { label: 'Sales History', path: '/sales-history', icon: Receipt, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
    { label: 'Purchases', path: '/purchases', icon: Truck, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Inventory', path: '/inventory', icon: Boxes, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Stock Transfer', path: '/transfers', icon: ArrowLeftRight, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Warehouses', path: '/warehouses', icon: Warehouse, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Suppliers', path: '/suppliers', icon: Users, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'Forecast', path: '/forecast', icon: LineChart, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'Reports', path: '/reports', icon: FileText, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'Alerts', path: '/alerts', icon: Bell, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF', 'SALES_STAFF'] },
    { label: 'Settings & Users', path: '/users', icon: Settings, roles: ['ADMIN'] },
    { label: 'Audit Logs', path: '/audit-logs', icon: ShieldCheck, roles: ['ADMIN'] },
  ];

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const roleLabel = user?.role ? user.role.replace(/_/g, ' ') : 'Member';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-[#0F172A] w-[240px] border-r border-[#E2E8F0]">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2E8F0] shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <Layers className="w-4 h-4" />
          </div>
          <div className="leading-none">
            <span className="text-base font-semibold tracking-tight text-[#0F172A]">
              StockSense
            </span>
          </div>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation"
            className="md:hidden p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => mobileOpen && onMobileClose()}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#2563EB] font-medium'
                    : 'text-[#64748B] font-medium hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#2563EB]"
                    />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User Profile Card + Logout */}
      <div className="p-3 border-t border-[#E2E8F0] shrink-0">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-[11px] text-[#64748B] truncate capitalize">
                {roleLabel.toLowerCase()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onMobileClose}
          />
          <div className="relative flex w-[240px] max-w-[80vw] bg-white z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
