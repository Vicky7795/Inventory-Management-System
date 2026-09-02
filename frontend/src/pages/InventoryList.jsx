import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Boxes, Search, Sliders, Warehouse, AlertCircle } from 'lucide-react';

export const InventoryList = () => {
  const { isWarehouse } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');

  // Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [newQuantity, setNewQuantity] = useState(0);
  const [adjustReason, setAdjustReason] = useState('Manual Stock Audit');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, whRes] = await Promise.all([api.get('/inventory'), api.get('/warehouses')]);
      setInventory(invRes.data || []);
      setWarehouses(whRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdjust = (inv) => {
    setAdjustTarget(inv);
    setNewQuantity(inv.quantity);
    setAdjustReason('Stock Count Audit Adjustment');
    setIsAdjustModalOpen(true);
  };

  const handleSaveAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;

    try {
      await api.post('/inventory/adjust', {
        productId: adjustTarget.product.id,
        warehouseId: adjustTarget.warehouse.id,
        newQuantity: Number(newQuantity),
        reason: adjustReason,
      });
      setIsAdjustModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to adjust stock');
    }
  };

  const filteredInventory = inventory.filter((inv) => {
    const matchSearch =
      inv.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      inv.product?.sku?.toLowerCase().includes(search.toLowerCase());

    const matchWarehouse = !selectedWarehouseId || inv.warehouse?.id === Number(selectedWarehouseId);

    return matchSearch && matchWarehouse;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Real-Time Inventory Ledger</h1>
          <p className="text-xs text-slate-500 mt-1">Multi-warehouse stock levels, rack/shelf/bin locations, and stock counts</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search Product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedWarehouseId}
            onChange={(e) => setSelectedWarehouseId(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold bg-white"
          >
            <option value="">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Warehouse</th>
                <th className="p-3">Rack/Shelf/Bin</th>
                <th className="p-3 text-right">Physical Qty</th>
                <th className="p-3 text-right">Reserved</th>
                <th className="p-3 text-right">Available Qty</th>
                <th className="p-3 text-center">Status</th>
                {isWarehouse && <th className="p-3 text-center">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.map((inv) => {
                const available = inv.availableQuantity || 0;
                const reorder = inv.product?.reorderLevel || 15;
                const isOut = available <= 0;
                const isLow = available <= reorder;

                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-800">{inv.product?.name}</td>
                    <td className="p-3 font-mono text-slate-600">{inv.product?.sku}</td>
                    <td className="p-3 font-medium text-slate-700">{inv.warehouse?.name}</td>
                    <td className="p-3 text-slate-600">{inv.location ? inv.location.formattedLocation : 'Unassigned'}</td>
                    <td className="p-3 text-right font-bold text-slate-900">{inv.quantity}</td>
                    <td className="p-3 text-right text-slate-500">{inv.reservedQuantity}</td>
                    <td className="p-3 text-right font-bold text-emerald-600">{inv.availableQuantity}</td>
                    <td className="p-3 text-center">
                      <Badge variant={isOut ? 'danger' : isLow ? 'warning' : 'success'}>
                        {isOut ? 'OUT OF STOCK' : isLow ? 'LOW STOCK' : 'HEALTHY'}
                      </Badge>
                    </td>
                    {isWarehouse && (
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleOpenAdjust(inv)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold"
                        >
                          Adjust
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      <Modal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} title="Manual Stock Adjustment" maxWidth="max-w-md">
        {adjustTarget && (
          <form onSubmit={handleSaveAdjustment} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-1">
              <div><span className="font-semibold text-slate-700">Product:</span> {adjustTarget.product?.name}</div>
              <div><span className="font-semibold text-slate-700">Warehouse:</span> {adjustTarget.warehouse?.name}</div>
              <div><span className="font-semibold text-slate-700">Current Stock:</span> {adjustTarget.quantity}</div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">New Physical Quantity *</label>
              <input
                type="number"
                min="0"
                required
                value={newQuantity}
                onChange={(e) => setNewQuantity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Reason for Adjustment *</label>
              <input
                type="text"
                required
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsAdjustModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-md font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md font-semibold">
                Apply Adjustment
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
