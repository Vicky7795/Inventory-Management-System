import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { StatCard } from '../components/common/StatCard';
import { formatINR } from '../utils/formatters';
import {
  Package,
  Boxes,
  IndianRupee,
  ArrowLeft,
  Warehouse,
  History,
  Activity,
  Calendar,
  AlertTriangle,
  CheckCircle,
  TrendingUp
} from 'lucide-react';

export const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [movements, setMovements] = useState([]);
  const [health, setHealth] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const [prodRes, invRes, movRes, healthRes, foreRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/inventory/product/${id}`),
        api.get(`/inventory/movements/product/${id}`),
        api.get(`/forecast/health/product/${id}`),
        api.get(`/forecast/product/${id}`),
      ]);

      setProduct(prodRes.data);
      setInventory(invRes.data || []);
      setMovements(movRes.data || []);
      setHealth(healthRes.data);
      setForecast(foreRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center p-12 text-slate-500 font-medium">Loading product profile...</div>;
  }

  if (error || !product) {
    return <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-md">{error || 'Product not found'}</div>;
  }

  const totalStock = inventory.reduce((sum, inv) => sum + (inv.quantity || 0), 0);
  const availableStock = inventory.reduce((sum, inv) => sum + (inv.availableQuantity || 0), 0);
  const totalValuation = totalStock * (product.purchasePrice || 0);

  const getHealthBadge = (status) => {
    if (status === 'Healthy') return 'success';
    if (status === 'Needs Attention') return 'warning';
    return 'danger';
  };

  return (
    <div className="space-y-6">
      {/* Back Link & Header */}
      <div>
        <Link to="/products" className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{product.name}</h1>
              <Badge variant={product.active ? 'success' : 'default'}>{product.active ? 'ACTIVE' : 'INACTIVE'}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              SKU: {product.sku} {product.barcode && `| Barcode: ${product.barcode}`}
            </p>
          </div>

          {/* Health Score Badge */}
          {health && (
            <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center font-bold text-sky-700 text-sm">
                {health.score}
              </div>
              <div>
                <div className="text-[10px] uppercase font-semibold text-slate-400">Inventory Health</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant={getHealthBadge(health.healthStatus)}>{health.healthStatus}</Badge>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Stock Units" value={totalStock} icon={Boxes} color="indigo" subtext={`Available: ${availableStock}`} />
        <StatCard title="Total Asset Valuation" value={formatINR(totalValuation)} icon={IndianRupee} color="emerald" subtext={`Cost: ${formatINR(product.purchasePrice)}`} />
        <StatCard title="Selling Price" value={formatINR(product.sellingPrice)} icon={TrendingUp} color="sky" subtext={`Margin: ${formatINR(product.sellingPrice - product.purchasePrice)}`} />
        <StatCard title="Reorder Point" value={product.reorderLevel} icon={AlertTriangle} color="amber" subtext={`Min: ${product.minimumStock} | Max: ${product.maximumStock}`} />
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Details Card */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3">Product Specifications</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Category</span>
              <span className="font-semibold text-slate-800">{product.category?.name || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Brand</span>
              <span className="font-semibold text-slate-800">{product.brand || 'Generic'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Unit</span>
              <span className="font-semibold text-slate-800">{product.unit || 'Pcs'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Expiry Required</span>
              <span className="font-semibold text-slate-800">{product.expiryRequired ? 'Yes' : 'No'}</span>
            </div>
            {product.expiryDate && (
              <div>
                <span className="text-slate-400 font-medium block">Expiry Date</span>
                <span className="font-semibold text-rose-600">{product.expiryDate}</span>
              </div>
            )}
            <div>
              <span className="text-slate-400 font-medium block">Created At</span>
              <span className="font-semibold text-slate-800">{product.createdAt?.substring(0, 10)}</span>
            </div>
          </div>
          <div>
            <span className="text-slate-400 font-medium block text-xs mb-1">Description</span>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-md border border-slate-100">
              {product.description || 'No additional description provided.'}
            </p>
          </div>
        </div>

        {/* Reorder Recommendation Box */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-sky-600" /> Smart Forecast & Reorder
            </h3>
            {forecast ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-sky-50 border border-sky-100 rounded-md text-sky-900 font-medium">
                  {forecast.recommendation}
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Avg Daily Demand:</span>
                  <span className="font-bold text-slate-800">{forecast.avgDailyDemand} units/day</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Expected Stockout:</span>
                  <span className="font-bold text-rose-600">{forecast.expectedStockoutDate || 'N/A'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Recommended Reorder Qty:</span>
                  <span className="font-bold text-emerald-600">{forecast.recommendedOrderQuantity} units</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Calculating demand predictions...</p>
            )}
          </div>
        </div>
      </div>

      {/* Warehouse Stock Breakdown */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Warehouse className="w-5 h-5 text-sky-600" /> Warehouse Stock Allocation
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Warehouse Name</th>
                <th className="p-3">Location / Rack</th>
                <th className="p-3 text-right">Physical Quantity</th>
                <th className="p-3 text-right">Reserved</th>
                <th className="p-3 text-right">Available Quantity</th>
                <th className="p-3 text-right">Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold text-slate-800">{inv.warehouse?.name}</td>
                  <td className="p-3 text-slate-600">{inv.location ? inv.location.formattedLocation : 'Unassigned'}</td>
                  <td className="p-3 text-right font-bold text-slate-900">{inv.quantity}</td>
                  <td className="p-3 text-right text-slate-500">{inv.reservedQuantity}</td>
                  <td className="p-3 text-right font-bold text-emerald-600">{inv.availableQuantity}</td>
                  <td className="p-3 text-right font-semibold text-slate-700">{formatINR(inv.quantity * product.purchasePrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement History */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-sky-600" /> Stock Movement History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Date & Time</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-right">Quantity</th>
                <th className="p-3">Reason / Reference</th>
                <th className="p-3">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-600">{m.createdAt?.replace('T', ' ').substring(0, 16)}</td>
                  <td className="p-3 font-medium text-slate-800">{m.warehouse?.name}</td>
                  <td className="p-3">
                    <Badge variant={m.type === 'PURCHASE' || m.type === 'TRANSFER_IN' ? 'success' : 'danger'}>
                      {m.type}
                    </Badge>
                  </td>
                  <td className="p-3 text-right font-bold">{m.quantity}</td>
                  <td className="p-3 text-slate-600">{m.reason || m.referenceType}</td>
                  <td className="p-3 text-slate-700">{m.performedBy || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
