import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Product, Order, User, Coupon, StoreSettings } from '../types';
import { ShieldCheck, Plus, Trash2, Edit2, Sparkles, RefreshCw, Layers, Sliders, Settings, Users, Percent, ShoppingBag, DollarSign, Package, Check, ArrowRight } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    categories,
    brands,
    orders,
    token,
    settings,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllUsers,
    updateOrderStatus,
    updateStoreSettings,
    getAiTagline
  } = useApp();

  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'users' | 'coupons' | 'cms'>('analytics');
  
  // Stats
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Forms states
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [taglineLoading, setTaglineLoading] = useState(false);
  const [taglineResult, setTaglineResult] = useState<string | null>(null);

  // Coupons states
  const [couponsList, setCouponsList] = useState<Coupon[]>([]);
  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({ code: '', type: 'percentage', value: 10, expiryDate: '2027-12-31', usageLimit: 100 });

  // CMS states
  const [cmsBanner, setCmsBanner] = useState({ title: '', subtitle: '', bgImage: '', ctaText: '' });

  useEffect(() => {
    if (activeTab === 'users' && token) {
      loadUsers();
    }
    if (activeTab === 'coupons') {
      loadCoupons();
    }
  }, [activeTab, token]);

  useEffect(() => {
    if (settings) {
      setCmsBanner(settings.homeBanner);
    }
  }, [settings]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    const list = await getAllUsers();
    setUsersList(list);
    setLoadingUsers(false);
  };

  const loadCoupons = async () => {
    try {
      const res = await fetch('/api/coupons');
      if (res.ok) setCouponsList(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  // Stats Calculations
  const totalRevenue = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const salesByCategory = categories.map((cat) => {
    const totalSales = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => {
        const catItems = o.items.filter((item) => {
          const prod = products.find((p) => p.id === item.productId);
          return prod?.category === cat.name;
        });
        const catSum = catItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
        return sum + catSum;
      }, 0);
    return { name: cat.name, sales: totalSales };
  });

  // Handle Product Save
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.description || !editingProduct?.price || !editingProduct?.category || !editingProduct?.brand) {
      alert('Please fill in all core product details.');
      return;
    }

    if (isNewProduct) {
      const saved = await createProduct(editingProduct);
      if (saved) {
        alert('Product created successfully.');
        setEditingProduct(null);
        setIsNewProduct(false);
      }
    } else {
      const saved = await updateProduct(editingProduct.id!, editingProduct);
      if (saved) {
        alert('Product details updated.');
        setEditingProduct(null);
      }
    }
  };

  // Request AI Tagline Copywrite
  const handleGenerateTagline = async () => {
    if (!editingProduct?.name || !editingProduct?.description) {
      alert('Please enter a product name and description first.');
      return;
    }
    setTaglineLoading(true);
    const tagline = await getAiTagline(editingProduct.name, editingProduct.description);
    setTaglineResult(tagline);
    setEditingProduct({
      ...editingProduct,
      description: `${editingProduct.description}\n\n"${tagline}"`
    });
    setTaglineLoading(false);
  };

  // Coupon Operations
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || !newCoupon.type || newCoupon.value === undefined) return;
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newCoupon)
      });
      if (res.ok) {
        alert('Promo Coupon created.');
        loadCoupons();
        setNewCoupon({ code: '', type: 'percentage', value: 10, expiryDate: '2027-12-31', usageLimit: 100 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      const res = await fetch(`/api/coupons/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        loadCoupons();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CMS Site Banner Updates
  const handleUpdateCMS = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings({
      homeBanner: cmsBanner
    });
    alert('Homepage CMS Banner saved successfully.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Admin header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white shadow">
            <ShieldCheck className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-gray-950">Administrative Suite</h1>
            <p className="text-xs text-gray-400">Zenith Storefront Operations Control Center</p>
          </div>
        </div>

        {/* Dashboard Menu tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-gray-50 border p-1 text-[11px] font-semibold text-gray-500">
          <button 
            onClick={() => setActiveTab('analytics')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            Analytics
          </button>
          <button 
            onClick={() => setActiveTab('products')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'products' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'orders' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            Orders Logistics
          </button>
          <button 
            onClick={() => setActiveTab('users')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'users' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            User Roles
          </button>
          <button 
            onClick={() => setActiveTab('coupons')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'coupons' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            Coupons
          </button>
          <button 
            onClick={() => setActiveTab('cms')} 
            className={`rounded px-3 py-1.5 transition-all cursor-pointer ${activeTab === 'cms' ? 'bg-white text-gray-950 shadow-sm font-bold' : 'hover:text-gray-950'}`}
          >
            CMS Settings
          </button>
        </div>
      </div>

      {/* --- TAB CONTENT AREA --- */}

      {/* 1. ANALYTICS METRICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Bento Stats row */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Stat: Rev */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Revenue</p>
                <p className="text-xl font-black text-gray-950">${totalRevenue.toFixed(2)}</p>
              </div>
            </div>

            {/* Stat: Orders */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Transactions</p>
                <p className="text-xl font-black text-gray-950">{orders.length}</p>
              </div>
            </div>

            {/* Stat: Products */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Package className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Active Catalog</p>
                <p className="text-xl font-black text-gray-950">{products.length} Products</p>
              </div>
            </div>

            {/* Stat: Stock Alerts */}
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 animate-pulse">
                <Percent className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Stock Alerts</p>
                <p className="text-xl font-black text-gray-950">{lowStockProducts.length} Reorder</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sales by category visualizer Custom SVG */}
            <div className="lg:col-span-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Sales Breakdown by Category</h3>
              <div className="space-y-4">
                {salesByCategory.map((item, idx) => {
                  const maxSale = Math.max(...salesByCategory.map(s => s.sales), 1);
                  const percentage = Math.round((item.sales / maxSale) * 100);
                  const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500'];
                  return (
                    <div key={idx} className="space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold text-gray-700">
                        <span>{item.name}</span>
                        <span className="font-mono">${item.sales.toFixed(2)} ({percentage}%)</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${colors[idx % colors.length]}`} 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Low stock table list */}
            <div className="lg:col-span-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Inventory Shortage Alerts</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {lowStockProducts.length === 0 ? (
                  <p className="text-xs text-emerald-600 font-semibold text-center py-4">All items in adequate stock levels.</p>
                ) : (
                  lowStockProducts.map(p => (
                    <div key={p.id} className="flex border border-gray-50 rounded-lg p-2 justify-between items-center text-xs">
                      <div className="truncate max-w-[120px]">
                        <p className="font-semibold text-gray-900 truncate">{p.name}</p>
                        <p className="text-[10px] font-mono text-gray-400">SKU: {p.sku}</p>
                      </div>
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 font-mono">
                        {p.stock} units
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS MANAGER */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Main button to toggle Create view */}
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Storefront Catalog CRUD</h3>
            <button 
              onClick={() => { setEditingProduct({ name: '', description: '', price: 99.00, category: 'Electronics', brand: 'Aero', stock: 10, sku: '', variants: [] }); setIsNewProduct(true); }}
              className="flex items-center gap-1.5 rounded-lg bg-gray-900 px-4 py-2 text-xs font-bold text-white hover:bg-gray-800 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Product form editing panel */}
          {editingProduct && (
            <form onSubmit={handleSaveProduct} className="rounded-xl border border-gray-200 bg-gray-50/50 p-6 space-y-4 text-xs">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-2">
                <h4 className="font-bold text-gray-900 text-sm">
                  {isNewProduct ? 'Create New Catalog Entry' : `Edit Product: ${editingProduct.name}`}
                </h4>
                <button type="button" onClick={() => { setEditingProduct(null); setIsNewProduct(false); }} className="font-bold text-gray-400 hover:text-gray-900">Cancel</button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-500 uppercase mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">SKU identifier</label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                    placeholder="Auto Generated"
                  />
                </div>

                <div className="sm:col-span-3">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block font-bold text-gray-500 uppercase">Product Description</label>
                    <button
                      type="button"
                      onClick={handleGenerateTagline}
                      disabled={taglineLoading}
                      className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-800 hover:bg-amber-100 border border-amber-200 cursor-pointer"
                    >
                      {taglineLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      <span>Generate AI Tagline Accent</span>
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                    placeholder="Enter thorough aesthetic and tactical descriptions of the item..."
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Compare At Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.compareAtPrice || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, compareAtPrice: e.target.value ? parseFloat(e.target.value) : undefined })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Stock Units</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.stock === undefined ? 10 : editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Category</label>
                  <select
                    value={editingProduct.category || 'Electronics'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  >
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Brand Lab</label>
                  <select
                    value={editingProduct.brand || 'Aero'}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  >
                    {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-500 uppercase mb-1">Cover Image URL</label>
                  <input
                    type="text"
                    value={editingProduct.image || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              {taglineResult && (
                <div className="rounded-lg bg-amber-50 p-3 border border-amber-100 text-amber-900 font-mono">
                  ✨ <strong>AI Creative Accent Tagline:</strong> {taglineResult}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => { setEditingProduct(null); setIsNewProduct(false); }} className="px-4 py-2 border border-gray-200 rounded text-gray-600">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-gray-950 text-white rounded font-bold">Save Product Entry</button>
              </div>
            </form>
          )}

          {/* List display */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">Product Name</th>
                  <th className="pb-3">SKU</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Inventory</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="py-4 font-semibold text-gray-900 flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="h-9 w-9 rounded object-cover border border-gray-100" />
                      <span className="truncate max-w-[200px]">{p.name}</span>
                    </td>
                    <td className="py-4 font-mono text-gray-400">{p.sku}</td>
                    <td className="py-4 text-gray-500">{p.category}</td>
                    <td className="py-4 font-semibold text-gray-900">${p.price.toFixed(2)}</td>
                    <td className="py-4">
                      <span className={`rounded-full px-2 py-0.5 font-bold font-mono text-[10px] ${p.stock <= 5 ? 'bg-rose-50 text-rose-700' : 'bg-gray-50 text-gray-700'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-4 text-right space-x-2">
                      <button 
                        onClick={() => { setEditingProduct(p); setIsNewProduct(false); }}
                        className="p-1.5 rounded-lg border border-gray-100 hover:border-gray-950 hover:bg-white transition-all text-gray-500 hover:text-gray-950 cursor-pointer"
                        title="Edit Entry"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => { if (confirm('Delete this product entry permanently?')) deleteProduct(p.id); }}
                        className="p-1.5 rounded-lg border border-gray-100 hover:border-red-500 hover:bg-white transition-all text-gray-400 hover:text-red-500 cursor-pointer"
                        title="Delete Product"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ORDERS LOGISTICS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Logistics Fulfillment</h3>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">Order Code</th>
                  <th className="pb-3">Customer Email</th>
                  <th className="pb-3">Ship Destination</th>
                  <th className="pb-3">Pricing Charged</th>
                  <th className="pb-3">Logistics Status</th>
                  <th className="pb-3 text-right">Fulfillment Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50/50">
                    <td className="py-4 font-mono font-bold text-gray-900">#{o.id}</td>
                    <td className="py-4 font-semibold text-gray-600">{o.userEmail}</td>
                    <td className="py-4 text-gray-500 truncate max-w-[150px]">{o.shippingAddress.city}, {o.shippingAddress.state}</td>
                    <td className="py-4 font-bold text-gray-900">${o.total.toFixed(2)}</td>
                    <td className="py-4">
                      <span className={`rounded-full px-2.5 py-0.5 font-mono font-bold uppercase text-[10px] ${o.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled' && (
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={() => updateOrderStatus(o.id, 'processing')}
                            className="rounded border border-gray-200 bg-white px-2 py-1 hover:border-gray-900 cursor-pointer"
                          >
                            Process
                          </button>
                          <button
                            onClick={() => updateOrderStatus(o.id, 'shipped')}
                            className="rounded border border-gray-200 bg-white px-2 py-1 hover:border-gray-900 cursor-pointer"
                          >
                            Ship Out
                          </button>
                          <button
                            onClick={() => updateOrderStatus(o.id, 'delivered')}
                            className="rounded bg-emerald-600 text-white px-2.5 py-1 hover:bg-emerald-700 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Check className="h-3 w-3" />
                            <span>Deliver</span>
                          </button>
                        </div>
                      )}
                      {(o.orderStatus === 'delivered' || o.orderStatus === 'cancelled') && (
                        <span className="text-[10px] text-gray-400 font-mono">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. USER ROLES */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">User Roster Controls</h3>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm overflow-x-auto text-xs">
            {loadingUsers ? (
              <p className="text-center py-6">Loading users roster...</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Joined On</th>
                    <th className="pb-3">Current Authorization</th>
                    <th className="pb-3 text-right">Promotion Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {usersList.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50/50">
                      <td className="py-4 font-semibold text-gray-900 flex items-center gap-2">
                        <img src={u.avatar} alt={u.name} className="h-7 w-7 rounded-full object-cover" />
                        <span>{u.name}</span>
                      </td>
                      <td className="py-4 text-gray-500 font-mono">{u.email}</td>
                      <td className="py-4 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-2.5 py-0.5 font-bold uppercase text-[10px] ${u.role === 'admin' ? 'bg-amber-50 text-amber-800' : 'bg-gray-50 text-gray-600'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {u.role !== 'admin' ? (
                          <button
                            onClick={async () => {
                              const res = await fetch(`/api/users/${u.id}/role`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                body: JSON.stringify({ role: 'admin' })
                              });
                              if (res.ok) { alert('Promoted to Admin.'); loadUsers(); }
                            }}
                            className="rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100 px-3 py-1 text-[10px] font-bold text-gray-700 cursor-pointer"
                          >
                            Make Admin
                          </button>
                        ) : (
                          <span className="text-[10px] text-amber-600 font-mono">Admin Authorization Checked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 5. COUPONS CREATOR */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 text-xs">
          {/* Coupon Generator */}
          <div className="lg:col-span-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 pb-2 border-b border-gray-100">Add Promo Coupon</h3>
            <form onSubmit={handleCreateCoupon} className="space-y-3.5">
              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Promo Code</label>
                <input
                  type="text"
                  required
                  value={newCoupon.code || ''}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className="w-full rounded border border-gray-200 px-3 py-2 uppercase outline-none"
                  placeholder="e.g. FLASH30"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Discount Type</label>
                <select
                  value={newCoupon.type}
                  onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value as any })}
                  className="w-full rounded border border-gray-200 px-3 py-2 outline-none bg-white"
                >
                  <option value="percentage">Percentage Discount (%)</option>
                  <option value="flat">Flat Cash Discount ($)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Discount Value</label>
                <input
                  type="number"
                  required
                  value={newCoupon.value || 0}
                  onChange={(e) => setNewCoupon({ ...newCoupon, value: parseFloat(e.target.value) })}
                  className="w-full rounded border border-gray-200 px-3 py-2 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-500 uppercase mb-0.5">Usage Cap Limit</label>
                <input
                  type="number"
                  required
                  value={newCoupon.usageLimit || 100}
                  onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: parseInt(e.target.value) })}
                  className="w-full rounded border border-gray-200 px-3 py-2 outline-none"
                />
              </div>

              <button type="submit" className="w-full rounded bg-gray-950 text-white font-bold py-2.5">Generate Coupon</button>
            </form>
          </div>

          {/* List display */}
          <div className="lg:col-span-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4 overflow-x-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Active Campaign Coupons</h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">Code</th>
                  <th className="pb-3">Reduction</th>
                  <th className="pb-3">Usage limit</th>
                  <th className="pb-3">Used times</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-mono">
                {couponsList.map(c => (
                  <tr key={c.id}>
                    <td className="py-3 font-sans font-bold text-gray-900">{c.code}</td>
                    <td className="py-3 font-semibold text-gray-700">{c.type === 'percentage' ? `${c.value}%` : `$${c.value}`}</td>
                    <td className="py-3 text-gray-500">{c.usageLimit} Max</td>
                    <td className="py-3 text-gray-500">{c.usedCount} Times</td>
                    <td className="py-3 text-right">
                      <button 
                        onClick={() => handleDeleteCoupon(c.id)}
                        className="p-1 text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. CMS SITE SETTINGS */}
      {activeTab === 'cms' && (
        <form onSubmit={handleUpdateCMS} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
            <Settings className="h-5 w-5 text-gray-900" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-950">Homepage CMS Visual Controls</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-gray-500 uppercase mb-1">Banner Large Title</label>
              <input
                type="text"
                required
                value={cmsBanner.title}
                onChange={(e) => setCmsBanner({ ...cmsBanner, title: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-gray-950"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-500 uppercase mb-1">Banner Action Tag (CTA)</label>
              <input
                type="text"
                required
                value={cmsBanner.ctaText}
                onChange={(e) => setCmsBanner({ ...cmsBanner, ctaText: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-gray-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-500 uppercase mb-1">Banner Description Subtitle</label>
              <textarea
                required
                rows={3}
                value={cmsBanner.subtitle}
                onChange={(e) => setCmsBanner({ ...cmsBanner, subtitle: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-gray-950"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-500 uppercase mb-1">Banner Background Image URL</label>
              <input
                type="text"
                required
                value={cmsBanner.bgImage}
                onChange={(e) => setCmsBanner({ ...cmsBanner, bgImage: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-gray-950"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="rounded-lg bg-gray-900 text-white font-bold px-6 py-2.5 hover:bg-gray-800 transition-all cursor-pointer">
              Apply Homepage Banner Changes
            </button>
          </div>
        </form>
      )}

    </div>
  );
};
