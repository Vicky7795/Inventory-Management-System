import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { History, Search, Filter } from 'lucide-react';

export const StockMovements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    fetchMovements();
  }, []);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inventory/movements');
      setMovements(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredMovements = movements.filter((m) => {
    const matchSearch =
      m.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.product?.sku?.toLowerCase().includes(search.toLowerCase()) ||
      m.reason?.toLowerCase().includes(search.toLowerCase());

    const matchType = !typeFilter || m.type === typeFilter;

    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stock Movements Audit</h1>
          <p className="text-xs text-slate-500 mt-1">Complete log of all stock IN, OUT, Transfer, Damage, and Adjustments</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search Product, SKU, or Reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold bg-white"
        >
          <option value="">All Movement Types</option>
          <option value="PURCHASE">PURCHASE (Stock IN)</option>
          <option value="SALE">SALE (Stock OUT)</option>
          <option value="TRANSFER_IN">TRANSFER IN</option>
          <option value="TRANSFER_OUT">TRANSFER OUT</option>
          <option value="ADJUSTMENT">ADJUSTMENT</option>
          <option value="DAMAGE">DAMAGE</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Date & Time</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3">Movement Type</th>
                <th className="p-3 text-right">Quantity</th>
                <th className="p-3">Reason / Reference</th>
                <th className="p-3">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMovements.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-600 font-mono">{m.createdAt?.replace('T', ' ').substring(0, 16)}</td>
                  <td className="p-3 font-semibold text-slate-800">{m.product?.name}</td>
                  <td className="p-3 font-mono text-slate-600">{m.product?.sku}</td>
                  <td className="p-3 font-medium text-slate-700">{m.warehouse?.name}</td>
                  <td className="p-3">
                    <Badge variant={m.type === 'PURCHASE' || m.type === 'TRANSFER_IN' ? 'success' : m.type === 'SALE' || m.type === 'TRANSFER_OUT' ? 'danger' : 'info'}>
                      {m.type}
                    </Badge>
                  </td>
                  <td className={`p-3 text-right font-bold ${m.quantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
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
