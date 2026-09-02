import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { ArrowLeftRight, CheckCircle, AlertTriangle, History } from 'lucide-react';

export const StockTransfer = () => {
  const [transfers, setTransfers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventoryList, setInventoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [productId, setProductId] = useState('');
  const [sourceWarehouseId, setSourceWarehouseId] = useState('');
  const [destWarehouseId, setDestWarehouseId] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [trRes, whRes, prodRes, invRes] = await Promise.all([
        api.get('/transfers'),
        api.get('/warehouses'),
        api.get('/products'),
        api.get('/inventory'),
      ]);
      setTransfers(trRes.data || []);
      setWarehouses(whRes.data || []);
      setProducts(prodRes.data || []);
      setInventoryList(invRes.data || []);

      if (prodRes.data?.length > 0) setProductId(prodRes.data[0].id);
      if (whRes.data?.length > 1) {
        setSourceWarehouseId(whRes.data[0].id);
        setDestWarehouseId(whRes.data[1].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSourceAvailableStock = () => {
    if (!productId || !sourceWarehouseId) return 0;
    const inv = inventoryList.find(
      (i) => i.product?.id === Number(productId) && i.warehouse?.id === Number(sourceWarehouseId)
    );
    return inv ? inv.availableQuantity || 0 : 0;
  };

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (sourceWarehouseId === destWarehouseId) {
      alert('Source and Destination warehouses cannot be identical.');
      return;
    }

    const available = getSourceAvailableStock();
    if (quantity > available) {
      alert(`Insufficient stock in source warehouse. Available: ${available}, Requested: ${quantity}`);
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        productId: Number(productId),
        sourceWarehouseId: Number(sourceWarehouseId),
        destinationWarehouseId: Number(destWarehouseId),
        quantity: Number(quantity),
      };

      await api.post('/transfers', payload);
      alert('Stock transfer completed successfully!');
      setQuantity(1);
      fetchData();
    } catch (err) {
      alert(err.message || 'Transfer failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inter-Warehouse Stock Transfer</h1>
        <p className="text-xs text-slate-500 mt-1">Transactionally reallocate inventory between fulfillment centers</p>
      </div>

      {/* Transfer Form Card */}
      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-xs max-w-3xl">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-sky-600" /> New Stock Transfer Request
        </h3>

        <form onSubmit={handleTransferSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Select Product *</label>
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white font-medium"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Source Warehouse (From) *</label>
              <select
                required
                value={sourceWarehouseId}
                onChange={(e) => setSourceWarehouseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <div className="mt-1 text-[11px] font-semibold text-slate-500">
                Available Stock: <span className="text-sky-700 font-bold">{getSourceAvailableStock()} units</span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Destination Warehouse (To) *</label>
              <select
                required
                value={destWarehouseId}
                onChange={(e) => setDestWarehouseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Transfer Quantity *</label>
            <input
              type="number"
              min="1"
              max={getSourceAvailableStock()}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 border border-slate-300 rounded-md font-bold text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || getSourceAvailableStock() <= 0}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-md transition-colors shadow-xs disabled:opacity-50 flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            {submitting ? 'Executing Transfer...' : 'Execute Stock Transfer'}
          </button>
        </form>
      </div>

      {/* Transfer History Log */}
      <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-sky-600" /> Recent Inter-Warehouse Transfers
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Transfer ID</th>
                <th className="p-3">Date</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">Source Warehouse</th>
                <th className="p-3">Destination Warehouse</th>
                <th className="p-3 text-right">Quantity</th>
                <th className="p-3">Initiated By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transfers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-sky-700">#TR-{t.id}</td>
                  <td className="p-3 text-slate-600">{t.createdAt?.replace('T', ' ').substring(0, 16)}</td>
                  <td className="p-3 font-semibold text-slate-800">{t.product?.name}</td>
                  <td className="p-3 font-medium text-slate-700">{t.sourceWarehouse?.name}</td>
                  <td className="p-3 font-medium text-emerald-700">{t.destinationWarehouse?.name}</td>
                  <td className="p-3 text-right font-bold text-slate-900">{t.quantity}</td>
                  <td className="p-3 text-slate-600">{t.createdBy || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
