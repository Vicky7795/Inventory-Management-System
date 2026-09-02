import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Link } from 'react-router-dom';
import { formatINR } from '../utils/formatters';
import { Plus, Search, Filter, Edit, Trash2, Eye, Barcode } from 'lucide-react';

export const ProductList = () => {
  const { isManager } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventoryList, setInventoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    sku: '',
    barcode: '',
    name: '',
    description: '',
    categoryId: '',
    brand: '',
    unit: 'Pcs',
    purchasePrice: '',
    sellingPrice: '',
    minimumStock: 10,
    maximumStock: 500,
    reorderLevel: 15,
    expiryRequired: false,
    expiryDate: '',
    initialWarehouseId: '',
    initialStock: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes, whRes, invRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/warehouses'),
        api.get('/inventory'),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
      setWarehouses(whRes.data || []);
      setInventoryList(invRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProductTotalStock = (productId) => {
    return inventoryList
      .filter((inv) => inv.product?.id === productId)
      .reduce((sum, inv) => sum + (inv.quantity || 0), 0);
  };

  const getStockStatus = (product) => {
    if (!product.active) return { label: 'INACTIVE', variant: 'default' };
    const stock = getProductTotalStock(product.id);
    if (stock <= 0) return { label: 'OUT OF STOCK', variant: 'danger' };
    if (product.reorderLevel && stock <= product.reorderLevel) return { label: 'LOW STOCK', variant: 'warning' };
    if (product.maximumStock && stock > product.maximumStock) return { label: 'OVERSTOCK', variant: 'info' };
    return { label: 'IN STOCK', variant: 'success' };
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      sku: `SKU-GEN-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      name: '',
      description: '',
      categoryId: categories[0]?.id || '',
      brand: '',
      unit: 'Pcs',
      purchasePrice: '',
      sellingPrice: '',
      minimumStock: 10,
      maximumStock: 500,
      reorderLevel: 15,
      expiryRequired: false,
      expiryDate: '',
      initialWarehouseId: warehouses[0]?.id || '',
      initialStock: 20,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      sku: p.sku,
      barcode: p.barcode || '',
      name: p.name,
      description: p.description || '',
      categoryId: p.category?.id || '',
      brand: p.brand || '',
      unit: p.unit || 'Pcs',
      purchasePrice: p.purchasePrice,
      sellingPrice: p.sellingPrice,
      minimumStock: p.minimumStock || 10,
      maximumStock: p.maximumStock || 500,
      reorderLevel: p.reorderLevel || 15,
      expiryRequired: p.expiryRequired || false,
      expiryDate: p.expiryDate || '',
      initialWarehouseId: '',
      initialStock: 0,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
      } else {
        await api.post('/products', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to save product');
    }
  };

  const handleDeactivate = async () => {
    if (!deletingId) return;
    try {
      await api.delete(`/products/${deletingId}`);
      setDeletingId(null);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to deactivate product');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase());

    const matchCategory = !selectedCategory || p.category?.id === Number(selectedCategory);

    const stock = getProductTotalStock(p.id);
    let matchStatus = true;
    if (stockStatusFilter === 'LOW_STOCK') matchStatus = stock > 0 && p.reorderLevel && stock <= p.reorderLevel;
    if (stockStatusFilter === 'OUT_OF_STOCK') matchStatus = stock <= 0;
    if (stockStatusFilter === 'IN_STOCK') matchStatus = stock > (p.reorderLevel || 0);

    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Product Directory</h1>
          <p className="text-xs text-slate-500 mt-1">Manage master product catalog, prices, thresholds, and SKUs</p>
        </div>
        {isManager && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm rounded-md transition-colors shadow-xs self-start"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search Name, SKU, or Barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 bg-white"
          >
            <option value="">All Stock Statuses</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-right">Purchase Price (₹)</th>
                <th className="p-3 text-right">Selling Price (₹)</th>
                <th className="p-3 text-right">Total Stock</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const status = getStockStatus(p);
                const stock = getProductTotalStock(p.id);
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="p-3">
                      <Link to={`/products/${p.id}`} className="font-semibold text-sky-700 hover:underline">
                        {p.name}
                      </Link>
                      <div className="text-[10px] text-slate-400">{p.brand || 'No Brand'}</div>
                    </td>
                    <td className="p-3 font-mono text-slate-600">{p.sku}</td>
                    <td className="p-3 text-slate-700">{p.category?.name}</td>
                    <td className="p-3 text-right text-slate-600">{formatINR(p.purchasePrice)}</td>
                    <td className="p-3 text-right font-semibold text-slate-900">{formatINR(p.sellingPrice)}</td>
                    <td className="p-3 text-right font-bold text-slate-800">{stock}</td>
                    <td className="p-3 text-center">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/products/${p.id}`}
                          className="p-1.5 text-slate-500 hover:text-sky-600 rounded-md hover:bg-slate-100"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {isManager && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-md hover:bg-slate-100"
                              title="Edit Product"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            {p.active && (
                              <button
                                onClick={() => setDeletingId(p.id)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 rounded-md hover:bg-slate-100"
                                title="Deactivate"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SKU *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Barcode</label>
              <input
                type="text"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Purchase Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.sellingPrice}
                onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reorder Level *</label>
              <input
                type="number"
                required
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Stock *</label>
              <input
                type="number"
                required
                value={formData.minimumStock}
                onChange={(e) => setFormData({ ...formData, minimumStock: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
              />
            </div>

            {!editingProduct && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Warehouse</label>
                  <select
                    value={formData.initialWarehouseId}
                    onChange={(e) => setFormData({ ...formData, initialWarehouseId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs bg-white"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stock Quantity</label>
                  <input
                    type="number"
                    value={formData.initialStock}
                    onChange={(e) => setFormData({ ...formData, initialStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
              </>
            )}

            <div className="sm:col-span-2 flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="expiryRequired"
                checked={formData.expiryRequired}
                onChange={(e) => setFormData({ ...formData, expiryRequired: e.target.checked })}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <label htmlFor="expiryRequired" className="text-xs font-semibold text-slate-700">
                Requires Expiry Date Tracking (Pharmaceuticals/Groceries)
              </label>
            </div>

            {formData.expiryRequired && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md text-xs font-semibold"
            >
              {editingProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeactivate}
        title="Deactivate Product"
        message="Are you sure you want to deactivate this product? It will no longer be available for POS sales."
        danger
      />
    </div>
  );
};
