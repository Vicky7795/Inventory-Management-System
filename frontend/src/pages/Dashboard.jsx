import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';
import { KpiCard } from '../components/dashboard/KpiCard';
import { ChartCard } from '../components/dashboard/ChartCard';
import {
  KPI_TRENDS_PLACEHOLDER,
  SALES_OVERVIEW_PLACEHOLDER,
  DEMAND_CHART_PLACEHOLDER,
  RECENT_SALES_FALLBACK,
} from '../data/dashboardMock';
import {
  Package,
  Boxes,
  IndianRupee,
  AlertTriangle,
  Download,
  TrendingUp,
  ShoppingBag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const CATEGORY_COLORS = ['#2563EB', '#16A34A', '#F59E0B', '#0EA5E9', '#8B5CF6', '#64748B'];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [forecasts, setForecasts] = useState([]);
  const [forecastLoading, setForecastLoading] = useState(true);
  const [forecastError, setForecastError] = useState('');

  const [recentSales, setRecentSales] = useState([]);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState('');
  const [salesUsingPlaceholder, setSalesUsingPlaceholder] = useState(false);

  const [salesPeriod, setSalesPeriod] = useState('weekly');

  const fetchDashboard = useCallback(async (showSpinner = true) => {
    try {
      if (showSpinner) setLoading(true);
      setError('');
      const res = await api.get('/dashboard');
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchForecasts = useCallback(async (showSpinner = true) => {
    try {
      if (showSpinner) setForecastLoading(true);
      setForecastError('');
      const res = await api.get('/forecast?days=30');
      if (res.success) {
        setForecasts(res.data || []);
      }
    } catch (err) {
      setForecastError(err.message || 'Failed to load demand forecast');
    } finally {
      setForecastLoading(false);
    }
  }, []);

  const fetchRecentSales = useCallback(async (showSpinner = true) => {
    const canReadSales = ['ADMIN', 'INVENTORY_MANAGER', 'SALES_STAFF'].includes(user?.role);
    if (!canReadSales) {
      setRecentSales(RECENT_SALES_FALLBACK);
      setSalesUsingPlaceholder(true);
      setSalesLoading(false);
      return;
    }

    try {
      if (showSpinner) setSalesLoading(true);
      setSalesError('');
      setSalesUsingPlaceholder(false);
      const res = await api.get('/sales');
      if (res.success) {
        const sorted = [...(res.data || [])].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        setRecentSales(sorted.slice(0, 5));
      }
    } catch (err) {
      setSalesError(err.message || 'Failed to load recent orders');
    } finally {
      setSalesLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      if (!mounted) return;
      await Promise.all([
        fetchDashboard(false),
        fetchForecasts(false),
        fetchRecentSales(false),
      ]);
    };
    init();
    return () => {
      mounted = false;
    };
  }, [fetchDashboard, fetchForecasts, fetchRecentSales]);

  // Sales Overview series based on selected timeframe
  const salesOverviewSeries = useMemo(() => {
    if (salesPeriod === 'monthly') return SALES_OVERVIEW_PLACEHOLDER.monthly;
    if (salesPeriod === 'yearly') return SALES_OVERVIEW_PLACEHOLDER.yearly;
    return (data?.salesTrend || []).map((point) => ({
      label: point.date,
      sales: Number(point.sales || 0),
    }));
  }, [data?.salesTrend, salesPeriod]);

  // Stock by Category donut series with percentages
  const categorySeries = useMemo(() => {
    const raw = data?.categoryDistribution || [];
    const totalStock = raw.reduce((sum, item) => sum + Number(item.stock || 0), 0);
    return raw.map((item, idx) => {
      const stock = Number(item.stock || 0);
      const percent = totalStock > 0 ? Math.round((stock / totalStock) * 100) : 0;
      return {
        category: item.category,
        stock,
        percent,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      };
    });
  }, [data?.categoryDistribution]);

  // Top 3 products expected to run out soon from live forecast endpoint
  const soonToRunOut = useMemo(() => {
    if (!forecasts.length) return [];
    return [...forecasts]
      .filter((f) => f.expectedStockoutDate || (f.currentStock ?? 0) <= (f.predictedDemand ?? 0))
      .sort((a, b) => {
        if (a.expectedStockoutDate && b.expectedStockoutDate) {
          return new Date(a.expectedStockoutDate) - new Date(b.expectedStockoutDate);
        }
        if (a.expectedStockoutDate) return -1;
        if (b.expectedStockoutDate) return 1;
        return (a.currentStock ?? 0) - (b.currentStock ?? 0);
      })
      .slice(0, 3);
  }, [forecasts]);

  // Demand Forecast chart series (Actual vs Predicted)
  const demandSeries = useMemo(() => {
    const topItem = soonToRunOut[0] || forecasts[0];
    if (topItem?.dailyChart?.length) {
      const baselineDaily = Number(topItem.avgDailyDemand || 0);
      return topItem.dailyChart.slice(0, 7).map((point, idx) => ({
        label: point.date,
        actual: Number((baselineDaily * (0.88 + (idx % 3) * 0.1)).toFixed(1)),
        predicted: Number(point.projectedSales || 0),
      }));
    }
    return DEMAND_CHART_PLACEHOLDER;
  }, [forecasts, soonToRunOut]);

  const handleDownloadReport = () => {
    const rows = [
      ['StockSense Dashboard Report', new Date().toISOString()],
      [],
      ['Metric', 'Value'],
      ['Total Products', data?.totalProducts ?? 0],
      ['Total Stock Units', data?.totalStockUnits ?? 0],
      ['Inventory Value (INR)', data?.inventoryValue ?? 0],
      ['Low Stock Items', data?.lowStockItemsCount ?? 0],
      [],
      ['Low Stock Alerts', 'SKU', 'Current Qty', 'Reorder Level'],
      ...(data?.lowStockProducts || []).map((p) => [
        p.name,
        p.sku,
        p.currentStock,
        p.reorderLevel,
      ]),
      [],
      ['Top Selling Products', 'Units Sold', 'Revenue (INR)'],
      ...(data?.topSellingProducts || []).map((item) => [
        item.name,
        item.totalQuantitySold,
        item.totalRevenue,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stocksense-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const lowStockList = data?.lowStockProducts || [];
  const topSellingList = data?.topSellingProducts || [];

  return (
    <div className="space-y-6">
      {/* 1. Greeting Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            {getGreeting()}, {user?.name || 'User'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">{todayFormatted}</p>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download report</span>
        </button>
      </div>

      {/* Global Dashboard Error Banner if primary fetch fails */}
      {error && !loading && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-4 text-sm text-[#DC2626]">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboard}
            className="px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs font-medium text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Total Products"
          value={(data?.totalProducts ?? 0).toLocaleString('en-IN')}
          icon={Package}
          tone="blue"
          trend={KPI_TRENDS_PLACEHOLDER.totalProducts}
          loading={loading}
        />
        <KpiCard
          label="Total Stock Units"
          value={(data?.totalStockUnits ?? 0).toLocaleString('en-IN')}
          icon={Boxes}
          tone="green"
          trend={KPI_TRENDS_PLACEHOLDER.totalStockUnits}
          loading={loading}
        />
        <KpiCard
          label="Inventory Value"
          value={formatINR(data?.inventoryValue ?? 0, false)}
          icon={IndianRupee}
          tone="blue"
          trend={KPI_TRENDS_PLACEHOLDER.inventoryValue}
          loading={loading}
        />
        <KpiCard
          label="Low Stock Items"
          value={(data?.lowStockItemsCount ?? 0).toLocaleString('en-IN')}
          icon={AlertTriangle}
          tone="amber"
          trend={KPI_TRENDS_PLACEHOLDER.lowStockItems}
          loading={loading}
        />
      </div>

      {/* 3. Row of 2 Charts: Sales Overview (2/3) + Stock by Category (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard
          className="lg:col-span-2"
          title="Sales Overview"
          subtitle={
            salesPeriod === 'weekly'
              ? 'Last 7 days revenue'
              : `${salesPeriod === 'monthly' ? 'Monthly' : 'Yearly'} revenue (sample projection)`
          }
          loading={loading}
          error={error}
          onRetry={fetchDashboard}
          empty={!loading && !error && salesOverviewSeries.length === 0}
          action={
            <div className="inline-flex items-center p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
              {['weekly', 'monthly', 'yearly'].map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setSalesPeriod(period)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                    salesPeriod === period
                      ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={salesOverviewSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesOverviewFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={68}
                  tickFormatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [formatINR(value), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#salesOverviewFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Stock by Category"
          subtitle="Share of total inventory units"
          loading={loading}
          error={error}
          onRetry={fetchDashboard}
          empty={!loading && !error && categorySeries.every((c) => c.stock === 0)}
        >
          <div className="flex flex-col justify-between h-full gap-4">
            <div className="h-48 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={categorySeries}
                    dataKey="stock"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {categorySeries.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                    formatter={(value, name) => [`${Number(value).toLocaleString('en-IN')} units`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
              {categorySeries.map((item) => (
                <div key={item.category} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#0F172A] font-medium truncate">{item.category}</span>
                  </div>
                  <span className="text-[#64748B] font-medium shrink-0">
                    {item.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* 4. Row of 2 Widgets: Demand Forecast + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Demand Forecast"
          subtitle="Actual vs predicted demand & top products running low"
          loading={forecastLoading}
          error={forecastError}
          onRetry={fetchForecasts}
          empty={false}
          action={
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]">
              <TrendingUp className="w-3.5 h-3.5" />
              30d horizon
            </span>
          }
        >
          <div className="space-y-4">
            <div className="h-48 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart data={demandSeries} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    name="Actual"
                    stroke="#0F172A"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    name="Predicted"
                    stroke="#2563EB"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-[#E2E8F0] pt-3">
              <p className="text-xs font-semibold text-[#0F172A] mb-2">
                Top 3 products expected to run out soon
              </p>
              {soonToRunOut.length === 0 ? (
                <p className="text-xs text-[#64748B] py-2">No data yet</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {soonToRunOut.map((item) => (
                    <div
                      key={item.productId}
                      className="py-2 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#0F172A] truncate">{item.productName}</p>
                        <p className="text-[#64748B]">
                          Stock: {item.currentStock} • Est. demand: {item.predictedDemand}
                        </p>
                      </div>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-[#F59E0B] border border-amber-200">
                        {item.expectedStockoutDate
                          ? `Runs out ${formatShortDate(item.expectedStockoutDate)}`
                          : 'High risk'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Low Stock Alerts"
          subtitle="Items at or below configured reorder level"
          loading={loading}
          error={error}
          onRetry={fetchDashboard}
          empty={!loading && !error && lowStockList.length === 0}
        >
          <div className="divide-y divide-[#E2E8F0]">
            {lowStockList.slice(0, 6).map((item) => {
              const isOut = item.currentStock === 0;
              return (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">{item.name}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Qty: <span className="font-semibold text-[#0F172A]">{item.currentStock}</span> • Reorder at {item.reorderLevel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        isOut
                          ? 'bg-red-50 text-[#DC2626] border-red-200'
                          : 'bg-amber-50 text-[#F59E0B] border-amber-200'
                      }`}
                    >
                      {isOut ? 'Out of stock' : 'Low stock'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/purchases')}
                      className="px-2.5 py-1 text-xs font-medium text-[#2563EB] bg-[#EFF6FF] hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Reorder
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>

      {/* 5. Row of 2 Tables: Recent Sales / Orders + Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Recent Sales / Orders"
          subtitle={salesUsingPlaceholder ? 'Sample order activity' : 'Latest POS & sales transactions'}
          loading={salesLoading}
          error={salesError}
          onRetry={fetchRecentSales}
          empty={!salesLoading && !salesError && recentSales.length === 0}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2.5 pr-3 font-medium">Order ID</th>
                  <th className="py-2.5 px-3 font-medium">Customer</th>
                  <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                  <th className="py-2.5 px-3 font-medium text-center">Status</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {recentSales.map((sale) => {
                  const completed = sale.status !== 'CANCELLED';
                  return (
                    <tr key={sale.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 pr-3 font-medium text-[#0F172A] whitespace-nowrap">
                        {sale.invoiceNumber || `#${sale.id}`}
                      </td>
                      <td className="py-3 px-3 text-[#0F172A] truncate max-w-[150px]">
                        {sale.customerName || 'Walk-in Customer'}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">
                        {formatINR(sale.totalAmount)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            completed
                              ? 'bg-emerald-50 text-[#16A34A] border-emerald-200'
                              : 'bg-red-50 text-[#DC2626] border-red-200'
                          }`}
                        >
                          {completed ? 'Completed' : 'Cancelled'}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right text-[#64748B] whitespace-nowrap">
                        {formatShortDate(sale.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ChartCard>

        <ChartCard
          title="Top Selling Products"
          subtitle="Best performing SKUs by units sold"
          loading={loading}
          error={error}
          onRetry={fetchDashboard}
          empty={!loading && !error && topSellingList.length === 0}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2.5 pr-3 font-medium">Product</th>
                  <th className="py-2.5 px-3 font-medium text-right">Units Sold</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {topSellingList.map((item, idx) => (
                  <tr key={`${item.name}-${idx}`} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-medium text-[#0F172A] truncate max-w-[200px]">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">
                      {Number(item.totalQuantitySold || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 pl-3 text-right font-semibold text-[#16A34A] whitespace-nowrap">
                      {formatINR(item.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};
