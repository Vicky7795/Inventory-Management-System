import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { formatINR } from '../utils/formatters';
import { Receipt, Search, Eye, Printer, Calendar } from 'lucide-react';

export const SalesHistory = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const res = await api.get('/sales');
      setSales(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = sales.filter(
    (s) =>
      s.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
      s.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      s.soldBy?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sales History & Invoices</h1>
          <p className="text-xs text-slate-500 mt-1">Audit log of completed sales transactions and receipts</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search by Invoice Number, Customer, or Sold By..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-sm focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Date & Time</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Payment Method</th>
                <th className="p-3">Sold By</th>
                <th className="p-3 text-right">Total Amount</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-sky-700">{s.invoiceNumber}</td>
                  <td className="p-3 text-slate-600">{s.createdAt?.replace('T', ' ').substring(0, 16)}</td>
                  <td className="p-3 font-medium text-slate-800">{s.customerName}</td>
                  <td className="p-3 text-slate-700">
                    <Badge variant="info">{s.paymentMethod}</Badge>
                  </td>
                  <td className="p-3 text-slate-700">{s.soldBy}</td>
                  <td className="p-3 text-right font-extrabold text-slate-900">{formatINR(s.totalAmount)}</td>
                  <td className="p-3 text-center">
                    <Badge variant={s.status === 'COMPLETED' ? 'success' : 'danger'}>{s.status}</Badge>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => setSelectedSale(s)}
                      className="p-1.5 text-slate-500 hover:text-sky-600 rounded-md hover:bg-slate-100"
                      title="View Invoice Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      <Modal isOpen={!!selectedSale} onClose={() => setSelectedSale(null)} title="Invoice Details" maxWidth="max-w-md">
        {selectedSale && (
          <div className="space-y-4 text-xs">
            <div className="text-center border-b border-slate-200 pb-3">
              <div className="text-base font-bold text-slate-900">StockSense Official Receipt</div>
              <div className="font-mono text-slate-500">Invoice: {selectedSale.invoiceNumber}</div>
              <div className="text-[10px] text-slate-400">{selectedSale.createdAt?.replace('T', ' ').substring(0, 19)}</div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Customer Name:</span> <span className="font-semibold text-slate-800">{selectedSale.customerName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Method:</span> <span className="font-semibold text-slate-800">{selectedSale.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Sales Staff:</span> <span className="font-semibold text-slate-800">{selectedSale.soldBy}</span>
              </div>
            </div>

            <table className="w-full text-left border-t border-b border-slate-200 py-2">
              <thead>
                <tr className="text-slate-500 font-semibold border-b border-slate-100">
                  <th className="py-1">Item</th>
                  <th className="py-1 text-center">Qty</th>
                  <th className="py-1 text-right">Price</th>
                  <th className="py-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedSale.items?.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1.5 font-medium text-slate-800">{item.product?.name}</td>
                    <td className="py-1.5 text-center font-bold text-slate-900">{item.quantity}</td>
                    <td className="py-1.5 text-right text-slate-600">{formatINR(item.unitPrice)}</td>
                    <td className="py-1.5 text-right font-semibold text-slate-900">{formatINR(item.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between text-base font-bold text-slate-900 pt-1">
              <span>Total Amount:</span>
              <span className="text-emerald-600">{formatINR(selectedSale.totalAmount)}</span>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-slate-900 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Copy
              </button>
              <button
                onClick={() => setSelectedSale(null)}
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
