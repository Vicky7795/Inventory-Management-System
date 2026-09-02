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
  ArrowLeftRight
} from 'lucide-react';

export const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const { user } = useAuth();
  const role = user?.role;

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
    { label: 'POS / Sales', path: '/pos', icon: ShoppingCart, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
    { label: 'Sales History', path: '/sales-history', icon: Receipt, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'] },
    { label: 'Products', path: '/products', icon: Package, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF', 'WAREHOUSE_STAFF'] },
    { label: 'Inventory', path: '/inventory', icon: Boxes, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Stock Transfer', path: '/transfers', icon: ArrowLeftRight, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Purchase Orders', path: '/purchases', icon: Truck, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Suppliers', path: '/suppliers', icon: Users, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'Warehouses', path: '/warehouses', icon: Warehouse, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF'] },
    { label: 'Demand Forecast', path: '/forecast', icon: LineChart, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'Alert Center', path: '/alerts', icon: Bell, roles: ['ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_STAFF', 'SALES_STAFF'] },
    { label: 'Reports', path: '/reports', icon: FileText, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { label: 'User Management', path: '/users', icon: Users, roles: ['ADMIN'] },
    { label: 'Audit Logs', path: '/audit-logs', icon: ShieldCheck, roles: ['ADMIN'] },
  ];

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 w-64 border-r border-slate-800">
      <div className="p-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <span className="text-lg font-bold text-white tracking-wide">StockSense ERP</span>
        </div>
        {mobileOpen && (
          <button onClick={onMobileClose} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => mobileOpen && onMobileClose()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-600 text-white font-semibold shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
              end={item.path === '/'}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
        StockSense v1.0.0 Production
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-none" onClick={onMobileClose} />
          <div className="relative flex-1 max-w-xs w-full bg-slate-900 z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
