import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Address } from '../types';
import { CheckCircle2, CreditCard, ChevronRight, Lock, MapPin, Truck, HelpCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export const CheckoutFlow: React.FC = () => {
  const {
    user,
    cart,
    placeOrder,
    setView
  } = useApp();

  const [step, setStep] = useState<number>(1); // 1: Shipping Address, 2: Shipping Method, 3: Payment Method, 4: Review & Pay
  const [pricing, setPricing] = useState<any>(null);
  
  // Form states
  const [address, setAddress] = useState<Partial<Address>>({
    name: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: ''
  });
  
  const [shippingMethod, setShippingMethod] = useState<string>('Standard Ground ($0.00)');
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('Credit Card (Stripe)');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Load pricing summary from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem('checkout_pricing');
    if (stored) {
      const p = JSON.parse(stored);
      setPricing(p);
      setShippingFee(p.shippingFee);
    } else {
      setView('cart');
    }

    // Populate with first saved address if available
    if (user && user.savedAddresses && user.savedAddresses.length > 0) {
      setAddress(user.savedAddresses[0]);
    } else if (user) {
      setAddress((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md text-center py-20 px-4">
        <Lock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h2 className="text-xl font-bold tracking-tight text-gray-950">Secure Checkout</h2>
        <p className="mt-2 text-sm text-gray-500">
          Please log in or register a free account to complete your secure payment transaction.
        </p>
        <button 
          onClick={() => setView('auth')}
          className="mt-6 rounded-full bg-gray-900 px-6 py-3 text-xs font-semibold text-white hover:bg-gray-800 transition-all cursor-pointer"
        >
          Sign In to Continue
        </button>
      </div>
    );
  }

  if (!pricing || cart.length === 0) return null;

  const handleNextStep = () => {
    if (step === 1) {
      // Validate address
      if (!address.name || !address.street || !address.city || !address.state || !address.zipCode || !address.phone) {
        alert('Please complete all required shipping address details.');
        return;
      }
    }
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleShippingMethodChange = (method: string, fee: number) => {
    setShippingMethod(method);
    setShippingFee(fee);
    
    // Update pricing summary
    const sub = pricing.subtotal;
    const t = pricing.tax;
    const disc = pricing.discountAmount;
    const finalTotal = Math.max(0, sub + fee + t - disc);
    
    setPricing({
      ...pricing,
      shippingFee: fee,
      total: finalTotal
    });
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    
    // Simulate API stripe delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const finalOrder = await placeOrder({
      items: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        variant: item.variant
      })),
      shippingAddress: address as Address,
      shippingMethod,
      paymentMethod,
      couponCode: pricing.couponCode,
      pricingSummary: {
        subtotal: pricing.subtotal,
        shippingFee: pricing.shippingFee,
        tax: pricing.tax,
        discountAmount: pricing.discountAmount,
        total: pricing.total
      }
    });

    setIsProcessing(false);
    if (finalOrder) {
      setView('orders', { orderId: finalOrder.id });
    } else {
      alert('Error finalizing your checkout transaction. Please try again.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Checkout Progress Stepper */}
      <div className="mx-auto max-w-3xl mb-12 flex items-center justify-between text-xs font-semibold font-mono text-gray-400">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-gray-950' : ''}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${step >= 1 ? 'border-gray-950 bg-gray-950 text-white font-bold' : 'border-gray-200'}`}>1</span>
          <span>SHIPPING</span>
        </div>
        <ChevronRight className="h-4 w-4" />
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-gray-950' : ''}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${step >= 2 ? 'border-gray-950 bg-gray-950 text-white font-bold' : 'border-gray-200'}`}>2</span>
          <span>METHOD</span>
        </div>
        <ChevronRight className="h-4 w-4" />
        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-gray-950' : ''}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${step >= 3 ? 'border-gray-950 bg-gray-950 text-white font-bold' : 'border-gray-200'}`}>3</span>
          <span>PAYMENT</span>
        </div>
        <ChevronRight className="h-4 w-4" />
        <div className={`flex items-center gap-2 ${step >= 4 ? 'text-gray-950' : ''}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${step >= 4 ? 'border-gray-950 bg-gray-950 text-white font-bold' : 'border-gray-200'}`}>4</span>
          <span>REVIEW</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Step Contents */}
        <div className="lg:col-span-8">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
            
            {/* STEP 1: SHIPPING ADDRESS */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <MapPin className="h-5 w-5 text-gray-900" />
                  <h2 className="text-lg font-bold tracking-tight text-gray-950">Shipping Details</h2>
                </div>
                
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={address.name || ''}
                      onChange={(e) => setAddress({ ...address, name: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                      placeholder="e.g. Jane Doe"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Street Address</label>
                    <input
                      type="text"
                      value={address.street || ''}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                      placeholder="e.g. 124 Infinite Loop, Suite 3B"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">City</label>
                    <input
                      type="text"
                      value={address.city || ''}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                      placeholder="Cupertino"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">State</label>
                      <input
                        type="text"
                        value={address.state || ''}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                        placeholder="CA"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">ZIP Code</label>
                      <input
                        type="text"
                        value={address.zipCode || ''}
                        onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
                        className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                        placeholder="95014"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={address.phone || ''}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                      placeholder="+1 (408) 555-0199"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Country</label>
                    <input
                      type="text"
                      value={address.country || 'United States'}
                      onChange={(e) => setAddress({ ...address, country: e.target.value })}
                      className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: SHIPPING METHOD */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Truck className="h-5 w-5 text-gray-900" />
                  <h2 className="text-lg font-bold tracking-tight text-gray-950">Shipping Courier Method</h2>
                </div>

                <div className="space-y-3">
                  <label 
                    className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-all ${shippingMethod.startsWith('Standard') ? 'border-gray-950 bg-gray-50' : 'border-gray-100 hover:bg-gray-50'}`}
                    onClick={() => handleShippingMethodChange('Standard Ground ($0.00)', 0)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${shippingMethod.startsWith('Standard') ? 'border-gray-950 bg-gray-950 text-white' : 'border-gray-300'}`}>
                        {shippingMethod.startsWith('Standard') && <span className="h-2 w-2 rounded-full bg-white"></span>}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Standard Ground Shipping</p>
                        <p className="text-xs text-gray-400">Delivered within 3 - 5 business days</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 font-mono">FREE</span>
                  </label>

                  <label 
                    className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-all ${shippingMethod.startsWith('Express') ? 'border-gray-950 bg-gray-50' : 'border-gray-100 hover:bg-gray-50'}`}
                    onClick={() => handleShippingMethodChange('Express Courier ($15.00)', 15)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${shippingMethod.startsWith('Express') ? 'border-gray-950 bg-gray-950 text-white' : 'border-gray-300'}`}>
                        {shippingMethod.startsWith('Express') && <span className="h-2 w-2 rounded-full bg-white"></span>}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Premium Express Delivery</p>
                        <p className="text-xs text-gray-400">Delivered within 1 - 2 business days</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-gray-950 font-mono">$15.00</span>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT METHOD */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <CreditCard className="h-5 w-5 text-gray-900" />
                  <h2 className="text-lg font-bold tracking-tight text-gray-950">Payment Verification</h2>
                </div>

                <div className="space-y-3">
                  <label 
                    className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-all ${paymentMethod === 'Credit Card (Stripe)' ? 'border-gray-950 bg-gray-50' : 'border-gray-100 hover:bg-gray-50'}`}
                    onClick={() => setPaymentMethod('Credit Card (Stripe)')}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${paymentMethod === 'Credit Card (Stripe)' ? 'border-gray-950 bg-gray-950 text-white' : 'border-gray-300'}`}>
                        {paymentMethod === 'Credit Card (Stripe)' && <span className="h-2 w-2 rounded-full bg-white"></span>}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Stripe Secure Checkout</p>
                        <p className="text-xs text-gray-400">Visa, Mastercard, Amex, Apple Pay</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-gray-400 font-mono">STRIPE</span>
                  </label>

                  <label 
                    className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-all ${paymentMethod === 'Cash on Delivery' ? 'border-gray-950 bg-gray-50' : 'border-gray-100 hover:bg-gray-50'}`}
                    onClick={() => setPaymentMethod('Cash on Delivery')}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${paymentMethod === 'Cash on Delivery' ? 'border-gray-950 bg-gray-950 text-white' : 'border-gray-300'}`}>
                        {paymentMethod === 'Cash on Delivery' && <span className="h-2 w-2 rounded-full bg-white"></span>}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Cash on Delivery (COD)</p>
                        <p className="text-xs text-gray-400">Pay inside person with cash upon logistics arrival</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-gray-400 font-mono">COD</span>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW & PAY */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <CheckCircle2 className="h-5 w-5 text-gray-900" />
                  <h2 className="text-lg font-bold tracking-tight text-gray-950">Order Review & Processing</h2>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-xs">
                  {/* Address summary */}
                  <div className="rounded-xl border border-gray-100 p-4 space-y-2">
                    <p className="font-bold text-gray-400 uppercase">Shipping Destination</p>
                    <p className="font-semibold text-gray-900">{address.name}</p>
                    <p className="text-gray-500">{address.street}, {address.city}, {address.state} {address.zipCode}</p>
                    <p className="text-gray-500">{address.phone}</p>
                  </div>

                  {/* Ship / Pay method */}
                  <div className="rounded-xl border border-gray-100 p-4 space-y-3">
                    <div>
                      <p className="font-bold text-gray-400 uppercase">Carrier Method</p>
                      <p className="font-semibold text-gray-900">{shippingMethod}</p>
                    </div>
                    <div>
                      <p className="font-bold text-gray-400 uppercase">Payment Channel</p>
                      <p className="font-semibold text-gray-900">{paymentMethod}</p>
                    </div>
                  </div>
                </div>

                {/* Secure Gateway Simulation */}
                {paymentMethod === 'Credit Card (Stripe)' && (
                  <div className="rounded-xl bg-gray-50 p-6 border border-gray-200 space-y-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <span>Simulated Secure Payment Card Gateway</span>
                      <Lock className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">Card Number</label>
                        <input
                          type="text"
                          defaultValue="4242 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 4242"
                          disabled
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none text-gray-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">Expiry Date</label>
                        <input
                          type="text"
                          defaultValue="12/28"
                          disabled
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none text-gray-500 font-mono text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">CVV</label>
                        <input
                          type="text"
                          defaultValue="***"
                          disabled
                          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none text-gray-500 font-mono text-center"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Stepper buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-100 text-xs">
              {step > 1 ? (
                <button
                  onClick={handlePrevStep}
                  className="flex items-center gap-1.5 font-bold text-gray-500 hover:text-gray-950 px-4 py-2 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  onClick={() => setView('cart')}
                  className="flex items-center gap-1.5 font-bold text-gray-500 hover:text-gray-950 px-4 py-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>To Cart</span>
                </button>
              )}

              {step < 4 ? (
                <button
                  onClick={handleNextStep}
                  className="rounded-lg bg-gray-900 px-6 py-2.5 font-bold text-white hover:bg-gray-800 transition-all cursor-pointer"
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Authorizing Secure Pay...</span>
                    </>
                  ) : (
                    <span>Authorize Payment & Place Order</span>
                  )}
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Right Side Order Items Column summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 pb-2 border-b border-gray-100">Checkout Items ({cart.length})</h3>
            
            <ul className="divide-y divide-gray-100 max-h-60 overflow-y-auto">
              {cart.map(item => (
                <li key={`${item.productId}-${item.variant || ''}`} className="flex py-3.5 text-xs text-gray-500">
                  <img src={item.image} alt={item.name} className="h-12 w-12 rounded object-cover shrink-0 border border-gray-100" />
                  <div className="ml-3 flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                    <p className="font-mono text-[10px] text-gray-400">Qty {item.quantity} &bull; {item.variant || 'Default'}</p>
                  </div>
                  <span className="ml-2 font-semibold text-gray-950">${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            {/* Price Calculations summary */}
            <div className="pt-4 border-t border-gray-100 space-y-2.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-gray-950">${pricing.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Courier</span>
                <span className="font-semibold text-gray-950">{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. Sales Tax</span>
                <span className="font-semibold text-gray-950">${pricing.tax.toFixed(2)}</span>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount</span>
                  <span>-${pricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-gray-950 pt-2 border-t border-dashed border-gray-100">
                <span>Total Charge</span>
                <span>${pricing.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 text-xs text-gray-500 leading-relaxed text-center">
            🔒 Fully compliant AES-256 standard SSL gateway. Your actual credentials are encrypted securely.
          </div>
        </div>
      </div>
    </div>
  );
};
