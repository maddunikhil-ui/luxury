import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { ShoppingCart, Trash2, Plus, Minus, Tag, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

export const CartView: React.FC = () => {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    validateCoupon,
    setView
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [activeCoupon, setActiveCoupon] = useState<{ code: string; type: string; value: number } | null>(null);
  const [validating, setValidating] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // Dynamic Pricing Math
  const shippingFee = subtotal > 150 || subtotal === 0 ? 0 : 15.00;
  const tax = parseFloat((subtotal * 0.08).toFixed(2)); // 8% sales tax estimate
  
  let discountAmount = 0;
  if (activeCoupon) {
    if (activeCoupon.type === 'percentage') {
      discountAmount = parseFloat(((subtotal * activeCoupon.value) / 100).toFixed(2));
    } else {
      discountAmount = activeCoupon.value;
    }
  }
  
  const total = Math.max(0, subtotal + shippingFee + tax - discountAmount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    if (!couponInput.trim()) return;

    setValidating(true);
    const result = await validateCoupon(couponInput);
    setValidating(false);

    if (result) {
      setActiveCoupon({
        code: result.code,
        type: result.type,
        value: result.value
      });
      setCouponInput('');
    } else {
      setCouponError('Invalid or expired coupon code.');
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  const handleProceedToCheckout = () => {
    // Store cart pricing context in sessionStorage so CheckoutFlow can parse it
    sessionStorage.setItem('checkout_pricing', JSON.stringify({
      subtotal,
      shippingFee,
      tax,
      discountAmount,
      total,
      couponCode: activeCoupon?.code || undefined
    }));
    setView('checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl text-center py-20 px-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 text-gray-400 mb-6">
          <ShoppingCart className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-gray-950">Your Cart is Empty</h2>
        <p className="mt-2 text-sm text-gray-500">
          Browse our sophisticated catalog and find the perfect addition to your workspace or wardrobe.
        </p>
        <button 
          onClick={() => setView('shop')}
          className="mt-6 rounded-full bg-gray-900 px-6 py-3 text-xs font-semibold text-white hover:bg-gray-800 transition-all cursor-pointer"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-gray-950 mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flow-root">
              <ul className="-my-6 divide-y divide-gray-100">
                {cart.map((item) => (
                  <li key={`${item.productId}-${item.variant || ''}`} className="flex py-6">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-50 border border-gray-100">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="h-full w-full object-cover object-center"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="ml-4 flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex justify-between text-sm font-semibold text-gray-950">
                          <button 
                            onClick={() => setView('product-details', { productId: item.productId })}
                            className="text-left hover:underline"
                          >
                            {item.name}
                          </button>
                          <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        {item.variant && (
                          <p className="mt-1 text-xs text-gray-400 font-medium bg-gray-50 inline-block px-2 py-0.5 rounded">
                            {item.variant}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-400 font-mono">Unit Price: ${item.price.toFixed(2)}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        {/* Qty selectors */}
                        <div className="flex items-center rounded-lg border border-gray-200">
                          <button 
                            onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variant)}
                            className="p-1.5 hover:bg-gray-50 text-gray-500 rounded-l-lg"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-xs font-semibold text-gray-800">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variant)}
                            className="p-1.5 hover:bg-gray-50 text-gray-500 rounded-r-lg"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Remove */}
                        <button 
                          onClick={() => removeFromCart(item.productId, item.variant)}
                          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="hidden sm:inline">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* Shipping incentive */}
          {subtotal < 150 ? (
            <div className="rounded-xl bg-amber-50/50 border border-amber-100 p-4 text-xs text-amber-800 flex items-center justify-between">
              <span>Add <strong>${(150 - subtotal).toFixed(2)}</strong> more to unlock <strong>Free Shipping</strong>.</span>
              <button onClick={() => setView('shop')} className="font-bold underline hover:text-amber-950">Browse Items</button>
            </div>
          ) : (
            <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4 text-xs text-emerald-800">
              🎉 Congratulations! Your order qualifies for <strong>Free Express Shipping</strong>.
            </div>
          )}
        </div>

        {/* Order Summary Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">Order Summary</h2>

            {/* Calculations */}
            <div className="space-y-3.5 text-sm border-b border-gray-100 pb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-950">${subtotal.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between text-gray-600">
                <span>Est. Shipping</span>
                <span className="font-semibold text-gray-950">
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Sales Tax (8%)</span>
                <span className="font-semibold text-gray-950">${tax.toFixed(2)}</span>
              </div>

              {activeCoupon && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" />
                    <span>Coupon ({activeCoupon.code})</span>
                  </span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="flex justify-between text-base font-bold text-gray-950">
              <span>Est. Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {/* Checkout Actions */}
            <div className="space-y-3">
              <button 
                onClick={handleProceedToCheckout}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3.5 text-xs font-bold text-white shadow-md transition-all hover:bg-gray-800 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button 
                onClick={() => setView('shop')}
                className="w-full text-center py-1.5 text-xs text-gray-400 hover:text-gray-900"
              >
                Continue Shopping
              </button>
            </div>
          </div>

          {/* Coupon Input Panel */}
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Promo Code</h3>
            {activeCoupon ? (
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <span className="font-mono font-semibold">{activeCoupon.code} Applied</span>
                <button onClick={handleRemoveCoupon} className="font-bold underline hover:text-emerald-950">Remove</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. WELCOME10"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs uppercase outline-none focus:border-gray-950"
                />
                <button 
                  type="submit" 
                  disabled={validating}
                  className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-2 text-xs font-bold text-gray-950 hover:bg-gray-100 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                >
                  {validating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
                </button>
              </form>
            )}
            {couponError && <p className="mt-2 text-[11px] text-red-600 font-semibold">{couponError}</p>}
            <p className="mt-3 text-[10px] text-gray-400 leading-relaxed">
              Use code <strong className="font-mono text-gray-500">WELCOME10</strong> for a 10% discount, or <strong className="font-mono text-gray-500">FLAT25</strong> for a flat $25 discount.
            </p>
          </div>

          {/* Security details */}
          <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 font-mono">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>SSL SECURED WITH ENCRYPTED CART HANDOFF</span>
          </div>
        </div>
      </div>
    </div>
  );
};
