import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { formatINR } from '../utils/formatters';
import { Truck, Plus, CheckCircle, Search, Eye, Trash2 } from 'lucide-react';

export const PurchaseOrders = () => {
  const { isWarehouse } = useAuth();
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);

  // Form State for PO creation
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [poRes, supRes, whRes, prodRes] = await Promise.all([
        api.get('/purchases'),
        api.get('/suppliers'),
        api.get('/warehouses'),
        api.get('/products'),
      ]);
      setPurchaseOrders(poRes.data || []);
      setSuppliers(supRes.data || []);
      setWarehouses(whRes.data || []);
      setProducts(prodRes.data || []);

      if (supRes.data?.length > 0) setSupplierId(supRes.data[0].id);
      if (whRes.data?.length > 0) setWarehouseId(whRes.data[0].id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setOrderItems([{ productId: products[0]?.id || '', quantity: 50, unitPrice: products[0]?.purchasePrice || 450 }]);
    setIsModalOpen(true);
  };

  const handleAddItemRow = () => {
    setOrderItems([
      ...orderItems,
      { productId: products[0]?.id || '', quantity: 50, unitPrice: products[0]?.purchasePrice || 450 },
    ]);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...orderItems];
    updated[index][field] = value;
    if (field === 'productId') {
      const prod = products.find((p) => p.id === Number(value));
      if (prod) updated[index].unitPrice = prod.purchasePrice;
    }
    setOrderItems(updated);
  };

  const handleRemoveItemRow = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleCreatePO = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        supplierId: Number(supplierId),
        warehouseId: Number(warehouseId),
        expectedDeliveryDate: expectedDate || null,
        items: orderItems.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      };

      await api.post('/purchases', payload);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to create Purchase Order');
    }
  };

  const handleReceiveStock = async (poId) => {
    if (!window.confirm('Are you sure you want to receive stock for this order? Inventory will be increased.')) return;
    try {
      await api.post(`/purchases/${poId}/receive`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to receive stock');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Purchase Orders</h1>
          <p className="text-xs text-slate-500 mt-1">Manage supplier orders and receive inventory into warehouses</p>
        </div>
        {isWarehouse && (
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm rounded-md transition-colors shadow-xs self-start"
          >
            <Plus className="w-4 h-4" /> Create Purchase Order
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">PO #</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Target Warehouse</th>
                <th className="p-3">Order Date</th>
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseOrders.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-sky-700">PO #{po.id}</td>
                  <td className="p-3 font-semibold text-slate-800">{po.supplier?.name}</td>
                  <td className="p-3 font-medium text-slate-700">{po.warehouse?.name}</td>
                  <td className="p-3 text-slate-600">{po.orderDate}</td>
                  <td className="p-3 text-right font-extrabold text-slate-900">{formatINR(po.totalAmount)}</td>
                  <td className="p-3 text-center">
                    <Badge variant={po.status === 'RECEIVED' ? 'success' : po.status === 'ORDERED' ? 'info' : 'warning'}>
                      {po.status}
                    </Badge>
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedPO(po)}
                        className="p-1.5 text-slate-500 hover:text-sky-600 rounded-md hover:bg-slate-100"
                        title="View PO Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {po.status === 'ORDERED' && isWarehouse && (
                        <button
                          onClick={() => handleReceiveStock(po.id)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold flex items-center gap-1"
                          title="Receive Stock into Inventory"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Receive Stock
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create PO Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Purchase Order" maxWidth="max-w-3xl">
        <form onSubmit={handleCreatePO} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Supplier *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Warehouse *</label>
              <select
                required
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Expected Delivery Date</label>
              <input
                type="date"
                value={expectedDate}
                onChange={(e) => setExpectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-slate-800">Order Items</h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
              {orderItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-md border border-slate-200">
                  <select
                    value={item.productId}
                    onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                    className="flex-1 px-2 py-1.5 border border-slate-300 rounded-md bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-20 px-2 py-1.5 border border-slate-300 rounded-md"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Unit Price (₹)"
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                    className="w-24 px-2 py-1.5 border border-slate-300 rounded-md"
                  />
                  <span className="w-28 text-right font-bold text-slate-900">
                    {formatINR((item.quantity || 0) * (item.unitPrice || 0))}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md font-semibold">
              Create Purchase Order
            </button>
          </div>
        </form>
      </Modal>

      {/* View PO Detail Modal */}
      <Modal isOpen={!!selectedPO} onClose={() => setSelectedPO(null)} title={`Purchase Order #${selectedPO?.id}`} maxWidth="max-w-xl">
        {selectedPO && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-md border border-slate-200">
              <div><span className="text-slate-500">Supplier:</span> <span className="font-bold text-slate-800">{selectedPO.supplier?.name}</span></div>
              <div><span className="text-slate-500">Target Warehouse:</span> <span className="font-bold text-slate-800">{selectedPO.warehouse?.name}</span></div>
              <div><span className="text-slate-500">Order Date:</span> {selectedPO.orderDate}</div>
              <div><span className="text-slate-500">Status:</span> <Badge variant={selectedPO.status === 'RECEIVED' ? 'success' : 'info'}>{selectedPO.status}</Badge></div>
            </div>

            <table className="w-full text-left border-t border-b border-slate-200 py-2">
              <thead>
                <tr className="text-slate-500 font-semibold border-b border-slate-100">
                  <th className="py-1">Product</th>
                  <th className="py-1 text-center">Ordered Qty</th>
                  <th className="py-1 text-center">Received Qty</th>
                  <th className="py-1 text-right">Unit Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedPO.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1.5 font-medium text-slate-800">{item.product?.name}</td>
                    <td className="py-1.5 text-center font-bold text-slate-900">{item.quantity}</td>
                    <td className="py-1.5 text-center font-bold text-emerald-600">{item.receivedQuantity}</td>
                    <td className="py-1.5 text-right font-semibold text-slate-700">{formatINR(item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between text-sm font-bold text-slate-900">
              <span>Total PO Value:</span>
              <span className="text-sky-700">{formatINR(selectedPO.totalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
