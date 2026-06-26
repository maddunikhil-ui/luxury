import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { CheckCircle2, ChevronRight, Download, Package, Truck, ArrowLeft, Star, ExternalLink, RefreshCw } from 'lucide-react';

export const OrdersView: React.FC = () => {
  const {
    orders,
    currentView,
    selectedOrderId,
    setView,
    addReview
  } = useApp();

  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewProdId, setReviewProdId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  const activeOrder = orders.find(o => o.id === selectedOrderId) || (orders.length > 0 ? orders[0] : null);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProdId || !reviewComment.trim()) return;

    setSubmittingReview(true);
    const rev = await addReview(reviewProdId, reviewRating, reviewComment);
    setSubmittingReview(false);

    if (rev) {
      setReviewSuccess('Review published successfully! Thank you for your feedback.');
      setReviewComment('');
      setTimeout(() => {
        setReviewSuccess(null);
        setReviewProdId(null);
      }, 3000);
    }
  };

  const printInvoice = () => {
    window.print();
  };

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-xl text-center py-20 px-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-gray-400 mb-6">
          <Package className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-gray-950">No Orders Found</h2>
        <p className="mt-2 text-sm text-gray-500">
          You haven't placed any order transactions yet. Visit our shop and add premium items to checkout.
        </p>
        <button 
          onClick={() => setView('shop')}
          className="mt-6 rounded-full bg-gray-900 px-6 py-3 text-xs font-semibold text-white hover:bg-gray-800 transition-all cursor-pointer"
        >
          Explore Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 mb-8">
        <Package className="h-6 w-6 text-gray-900" />
        <h1 className="text-2xl font-bold tracking-tight text-gray-950">My Purchase History</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Side: Order list items */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Order Logs</h2>
          <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
            {orders.map((o) => (
              <div 
                key={o.id}
                onClick={() => setView('orders', { orderId: o.id })}
                className={`rounded-xl border p-4 transition-all cursor-pointer ${activeOrder?.id === o.id ? 'border-gray-950 bg-gray-50/50 shadow-sm' : 'border-gray-100 bg-white hover:bg-gray-50'}`}
              >
                <div className="flex justify-between items-start text-xs font-mono mb-2">
                  <span className="font-bold text-gray-900">#{o.id}</span>
                  <span className="text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span className="font-semibold text-gray-900">${o.total.toFixed(2)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 font-semibold font-mono text-[10px] uppercase ${o.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-800' : o.orderStatus === 'cancelled' ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'}`}>
                    {o.orderStatus}
                  </span>
                </div>
                <p className="mt-2 text-[10px] text-gray-400 truncate">
                  {o.items.map(item => `${item.name} (x${item.quantity})`).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Log details & logistics tracking */}
        {activeOrder && (
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
              
              {/* Top Summary */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-400 font-mono uppercase">ORDER ID:</span>
                    <span className="text-base font-bold text-gray-950 font-mono">#{activeOrder.id}</span>
                  </div>
                  <p className="text-xs text-gray-400">Transaction Date: {new Date(activeOrder.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={printInvoice}
                    className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Print Receipt</span>
                  </button>
                </div>
              </div>

              {/* Status Banner */}
              <div className="rounded-xl bg-gray-50 p-4 border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-white">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Carrier Tracking</p>
                    <p className="font-bold text-gray-900">{activeOrder.trackingNumber || 'PENDING ASSIGNMENT'}</p>
                  </div>
                </div>
                <div>
                  <span className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${activeOrder.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                    Payment {activeOrder.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Order Items Table */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Order Items</h3>
                <ul className="divide-y divide-gray-100 border-t border-b border-gray-100 py-2">
                  {activeOrder.items.map((item, idx) => (
                    <li key={idx} className="flex py-4 justify-between items-center text-xs">
                      <div className="flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="h-12 w-12 rounded object-cover border border-gray-100" />
                        <div>
                          <p className="font-semibold text-gray-950">{item.name}</p>
                          <p className="text-gray-400 font-mono text-[10px] mt-0.5">
                            Qty {item.quantity} &bull; {item.variant || 'Standard'} &bull; ${item.price.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-bold text-gray-950">${(item.price * item.quantity).toFixed(2)}</span>
                        {activeOrder.orderStatus === 'delivered' && (
                          <button 
                            onClick={() => setReviewProdId(item.productId)}
                            className="rounded-lg border border-gray-200 px-2.5 py-1 text-[10px] font-bold text-gray-600 hover:border-gray-950 hover:text-gray-950 transition-colors cursor-pointer"
                          >
                            Review Item
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Review Dialog simulator if active */}
              {reviewProdId && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/20 p-5 space-y-4 text-xs">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-gray-900">Share Your Experience</h4>
                    <button onClick={() => setReviewProdId(null)} className="font-bold text-gray-400 hover:text-gray-950">Cancel</button>
                  </div>

                  <form onSubmit={handleReviewSubmit} className="space-y-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-gray-500">Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button 
                            key={num}
                            type="button"
                            onClick={() => setReviewRating(num)}
                            className="text-amber-400 hover:scale-115 transition-transform"
                          >
                            <Star className={`h-4.5 w-4.5 ${reviewRating >= num ? 'fill-amber-400' : ''}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-gray-500 mb-1">Your Review</label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="What did you love or dislike about this product? Your honest thoughts help the community."
                        rows={3}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-gray-900"
                      />
                    </div>

                    {reviewSuccess && <p className="text-emerald-600 font-semibold">{reviewSuccess}</p>}

                    <div className="flex justify-end">
                      <button 
                        type="submit" 
                        disabled={submittingReview}
                        className="rounded-lg bg-gray-900 px-4 py-2 text-xs font-bold text-white hover:bg-gray-800 disabled:opacity-50 flex items-center gap-1"
                      >
                        {submittingReview ? <RefreshCw className="h-3 w-3 animate-spin" /> : 'Publish Review'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Tracking Timeline */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Shipping History Logs</h3>
                <div className="relative border-l border-gray-100 pl-4 ml-2.5 space-y-6">
                  {activeOrder.timeline.map((event, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -left-6.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white ring-4 ring-white border-2 border-gray-900">
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-900"></span>
                      </span>
                      <div className="text-xs">
                        <p className="font-bold text-gray-950">{event.status}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{new Date(event.timestamp).toLocaleString()}</p>
                        <p className="text-gray-500 mt-1 leading-relaxed">{event.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total calculations */}
              <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 text-xs gap-6">
                {/* Ship to destination */}
                <div className="space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Shipped Destination</p>
                  <p className="font-semibold text-gray-900">{activeOrder.shippingAddress.name}</p>
                  <p className="text-gray-500">{activeOrder.shippingAddress.street}, {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.state} {activeOrder.shippingAddress.zipCode}</p>
                  <p className="text-gray-500">{activeOrder.shippingAddress.phone}</p>
                </div>

                {/* Charges */}
                <div className="space-y-2 text-right">
                  <div className="flex justify-between sm:justify-end gap-12 text-gray-500">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-gray-900 font-mono">${activeOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between sm:justify-end gap-12 text-gray-500">
                    <span>Shipping Speed:</span>
                    <span className="font-semibold text-gray-900 font-mono">
                      {activeOrder.shippingFee === 0 ? 'FREE' : `$${activeOrder.shippingFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between sm:justify-end gap-12 text-gray-500">
                    <span>Est. Tax:</span>
                    <span className="font-semibold text-gray-900 font-mono">${activeOrder.tax.toFixed(2)}</span>
                  </div>
                  {activeOrder.discountAmount > 0 && (
                    <div className="flex justify-between sm:justify-end gap-12 text-emerald-600 font-medium">
                      <span>Discount code ({activeOrder.couponCode}):</span>
                      <span className="font-mono">-${activeOrder.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between sm:justify-end gap-12 text-sm font-bold text-gray-950 pt-2 border-t border-gray-100">
                    <span>Final Charged:</span>
                    <span className="font-mono">${activeOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};
