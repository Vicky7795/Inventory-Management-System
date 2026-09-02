import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { formatINR } from '../utils/formatters';
import {
  Package,
  Boxes,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  XCircle,
  Clock,
  ShoppingCart
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 font-medium">
        Loading real-time inventory metrics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-rose-50 border border-rose-200 rounded-md text-rose-700 text-sm">
        {error}
      </div>
    );
  }

  const COLORS = ['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time inventory valuation, sales momentum, and reorder intelligence</p>
        </div>
        <button
          onClick={fetchDashboard}
          className="px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs self-start"
        >
          Refresh Data
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Products" value={data?.totalProducts || 0} icon={Package} color="sky" subtext="Active catalog items" />
        <StatCard title="Total Stock Units" value={data?.totalStockUnits?.toLocaleString('en-IN') || 0} icon={Boxes} color="indigo" subtext="Across all warehouses" />
        <StatCard title="Inventory Value" value={formatINR(data?.inventoryValue || 0)} icon={IndianRupee} color="emerald" subtext="Total asset valuation" />
        <StatCard title="Today's Sales" value={formatINR(data?.todaySales || 0)} icon={TrendingUp} color="purple" subtext={`Monthly: ${formatINR(data?.monthlySales || 0, false)}`} />
        <StatCard title="Low Stock Items" value={data?.lowStockItemsCount || 0} icon={AlertTriangle} color="amber" subtext="Below reorder point" />
        <StatCard title="Out of Stock" value={data?.outOfStockItemsCount || 0} icon={XCircle} color="rose" subtext="Needs instant PO" />
        <StatCard title="Expiring Soon" value={data?.expiringSoonCount || 0} icon={Clock} color="rose" subtext="Within 30 days" />
        <StatCard title="Pending POs" value={data?.pendingPurchaseOrdersCount || 0} icon={ShoppingCart} color="sky" subtext="Awaiting stock receipt" />
      </div>

      {/* Charts Grid - Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-800">7-Day Sales Trend (₹)</h3>
            <span className="text-xs text-slate-500 font-medium">Daily Revenue</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.salesTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip formatter={(value) => [formatINR(value), 'Sales']} />
                <Area type="monotone" dataKey="sales" stroke="#0284c7" fill="#e0f2fe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Pie Chart */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4">Inventory by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.categoryDistribution || []} dataKey="stock" nameKey="category" cx="50%" cy="50%" outerRadius={80} label>
                  {(data?.categoryDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend fontSize={11} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Grid - Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock Movement IN vs OUT */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4">Stock Movement (IN vs OUT)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.stockMovements || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="inCount" name="Stock IN (Received/Purchased)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outCount" name="Stock OUT (Sold/Dispatched)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Value by Category */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4">Valuation by Category (₹)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryValues || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="category" type="category" stroke="#64748b" fontSize={12} width={100} />
                <Tooltip formatter={(val) => [formatINR(val), 'Asset Value']} />
                <Bar dataKey="value" name="Valuation" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables Row: Top Selling & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4">Top Selling Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-2.5">Product Name</th>
                  <th className="p-2.5 text-right">Units Sold</th>
                  <th className="p-2.5 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.topSellingProducts || []).map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-2.5 font-medium text-slate-800">{item.name}</td>
                    <td className="p-2.5 text-right font-bold text-slate-700">{item.totalQuantitySold}</td>
                    <td className="p-2.5 text-right font-semibold text-emerald-600">{formatINR(item.totalRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4">Products Below Reorder Point</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-2.5">SKU</th>
                  <th className="p-2.5">Product</th>
                  <th className="p-2.5 text-right">Current Stock</th>
                  <th className="p-2.5 text-right">Reorder Level</th>
                  <th className="p-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.lowStockProducts || []).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono text-slate-600">{p.sku}</td>
                    <td className="p-2.5 font-medium text-slate-800">{p.name}</td>
                    <td className="p-2.5 text-right font-bold text-rose-600">{p.currentStock}</td>
                    <td className="p-2.5 text-right text-slate-500">{p.reorderLevel}</td>
                    <td className="p-2.5 text-center">
                      <Badge variant={p.currentStock === 0 ? 'danger' : 'warning'}>
                        {p.currentStock === 0 ? 'OUT OF STOCK' : 'LOW STOCK'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
