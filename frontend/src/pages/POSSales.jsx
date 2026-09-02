import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { formatINR } from '../utils/formatters';
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Barcode,
  CreditCard,
  IndianRupee,
  Printer
} from 'lucide-react';

export const POSSales = () => {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState('');
  const [inventoryList, setInventoryList] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Receipt Modal State
  const [completedSale, setCompletedSale] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [prodRes, whRes, invRes] = await Promise.all([
        api.get('/products'),
        api.get('/warehouses'),
        api.get('/inventory'),
      ]);
      setProducts(prodRes.data || []);
      setWarehouses(whRes.data || []);
      setInventoryList(invRes.data || []);
      if (whRes.data?.length > 0) {
        setSelectedWarehouseId(whRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getAvailableStock = (productId) => {
    if (!selectedWarehouseId) return 0;
    const inv = inventoryList.find(
      (i) => i.product?.id === productId && i.warehouse?.id === Number(selectedWarehouseId)
    );
    return inv ? inv.availableQuantity || 0 : 0;
  };

  const addToCart = (product) => {
    const available = getAvailableStock(product.id);
    if (available <= 0) {
      alert(`Cannot add '${product.name}' to cart. Product is out of stock in this warehouse.`);
      return;
    }

    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + 1 > available) {
        alert(`Cannot add more units. Max available stock is ${available}.`);
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity: 1, availableStock: available }]);
    }
  };

  const updateCartQty = (productId, delta) => {
    const available = getAvailableStock(productId);
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty > available) {
              alert(`Cannot exceed available stock (${available}).`);
              return item;
            }
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.quantity * item.product.sellingPrice, 0);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty.');
      return;
    }
    if (!selectedWarehouseId) {
      alert('Please select a checkout warehouse.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        warehouseId: Number(selectedWarehouseId),
        customerName: customerName.trim() || 'Walk-in Customer',
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const res = await api.post('/sales', payload);
      if (res.success) {
        setCompletedSale(res.data);
        setCart([]);
        // Refresh stock data
        const invRes = await api.get('/inventory');
        setInventoryList(invRes.data || []);
      }
    } catch (err) {
      alert(err.message || 'Sale checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!p.active) return false;
    const matchSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Point of Sale (POS)</h1>
          <p className="text-xs text-slate-500 mt-1">Instant checkout with live inventory deduction and concurrency locking</p>
        </div>

        {/* Warehouse Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-700">Fulfillment Warehouse:</label>
          <select
            value={selectedWarehouseId}
            onChange={(e) => setSelectedWarehouseId(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-xs font-semibold bg-white"
          >
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Product Selection Grid (8 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search product by Name, SKU, or Scan Barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm focus:outline-none"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredProducts.map((p) => {
              const available = getAvailableStock(p.id);
              const isOut = available <= 0;
              return (
                <div
                  key={p.id}
                  onClick={() => !isOut && addToCart(p)}
                  className={`bg-white rounded-lg border p-3 flex flex-col justify-between transition-all cursor-pointer ${
                    isOut
                      ? 'border-slate-200 opacity-60 bg-slate-50 cursor-not-allowed'
                      : 'border-slate-200 hover:border-sky-500 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-bold text-xs text-slate-800 line-clamp-1">{p.name}</span>
                      <Badge variant={isOut ? 'danger' : available <= p.reorderLevel ? 'warning' : 'success'}>
                        {isOut ? 'OUT' : `${available} left`}
                      </Badge>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono mt-1">SKU: {p.sku}</div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                    <span className="text-sm font-extrabold text-slate-900">{formatINR(p.sellingPrice)}</span>
                    <button
                      disabled={isOut}
                      className="p-1 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-md transition-colors text-xs font-semibold disabled:opacity-50"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Sale Cart & Checkout Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 pb-3 border-b border-slate-200 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-sky-600" /> Current Sale Order ({cart.length})
            </h3>

            {/* Customer & Payment Inputs */}
            <div className="grid grid-cols-2 gap-3 my-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Credit/Debit Card</option>
                  <option value="UPI">UPI / Digital Wallet</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Cart is empty. Click products on the left to add items.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{item.product.name}</div>
                      <div className="text-[10px] text-slate-500">{formatINR(item.product.sellingPrice)} each</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateCartQty(item.product.id, -1)}
                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-bold text-xs text-slate-900">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.product.id, 1)}
                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right w-20 font-bold text-xs text-slate-900">
                      {formatINR(item.quantity * item.product.sellingPrice)}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Checkout Footer */}
          <div className="pt-4 border-t border-slate-200 space-y-3 mt-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600 font-medium">Subtotal</span>
              <span className="font-bold text-slate-900">{formatINR(calculateTotal())}</span>
            </div>
            <div className="flex justify-between items-center text-lg font-extrabold border-t border-slate-100 pt-2">
              <span className="text-slate-900">Total Payable</span>
              <span className="text-emerald-600">{formatINR(calculateTotal())}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || submitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-md transition-colors shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              {submitting ? 'Processing Checkout...' : 'Complete Sale & Print Receipt'}
            </button>
          </div>
        </div>
      </div>

      {/* Sale Receipt Modal */}
      <Modal isOpen={!!completedSale} onClose={() => setCompletedSale(null)} title="Sale Receipt" maxWidth="max-w-md">
        {completedSale && (
          <div className="space-y-4 text-xs">
            <div className="text-center border-b border-slate-200 pb-3">
              <div className="text-lg font-bold text-slate-900">StockSense POS</div>
              <div className="text-slate-500 font-mono">Invoice #: {completedSale.invoiceNumber}</div>
              <div className="text-[10px] text-slate-400 mt-1">{completedSale.createdAt?.replace('T', ' ').substring(0, 19)}</div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Customer:</span> <span className="font-semibold text-slate-800">{completedSale.customerName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Method:</span> <span className="font-semibold text-slate-800">{completedSale.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Cashier:</span> <span className="font-semibold text-slate-800">{completedSale.soldBy}</span>
              </div>
            </div>

            <table className="w-full text-left border-t border-b border-slate-200 py-2">
              <thead>
                <tr className="text-slate-500 font-semibold border-b border-slate-100">
                  <th className="py-1">Item</th>
                  <th className="py-1 text-center">Qty</th>
                  <th className="py-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {completedSale.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1.5 font-medium text-slate-800">{item.product?.name}</td>
                    <td className="py-1.5 text-center font-bold text-slate-900">{item.quantity}</td>
                    <td className="py-1.5 text-right font-semibold text-slate-900">{formatINR(item.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between text-base font-bold text-slate-900 pt-1">
              <span>Total Paid:</span>
              <span className="text-emerald-600">{formatINR(completedSale.totalAmount)}</span>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-slate-900 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button
                onClick={() => setCompletedSale(null)}
                className="px-4 py-2 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
