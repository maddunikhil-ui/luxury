import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { Star, ShoppingCart, ShieldCheck, Heart, Truck, Sparkles, Plus, Minus, ThumbsUp, RefreshCw } from 'lucide-react';

export const ProductDetailsView: React.FC = () => {
  const {
    products,
    selectedProductId,
    cart,
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    setView
  } = useApp();

  const [qty, setQty] = useState<number>(1);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  
  // Gemini AI recommendation states
  const [aiRecs, setAiRecs] = useState<Product[]>([]);
  const [loadingRecs, setLoadingRecs] = useState<boolean>(false);

  const product = products.find(p => p.id === selectedProductId);

  const isWishlisted = wishlist.some(p => p?.id === product?.id);

  // Initialize variants
  useEffect(() => {
    if (product) {
      if (product.variants && product.variants.length > 0) {
        setSelectedVariant(product.variants[0]);
      } else {
        setSelectedVariant('Standard');
      }
      setQty(1);
      loadAiRecommendations();
    }
  }, [selectedProductId, product]);

  const loadAiRecommendations = async () => {
    if (!product) return;
    setLoadingRecs(true);
    try {
      const res = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: product.category, currentProductId: product.id })
      });
      if (res.ok) {
        const data = await res.json();
        setAiRecs(data);
      } else {
        // Fallback recommendations from static list
        const fallback = products
          .filter(p => p.category === product.category && p.id !== product.id)
          .slice(0, 3);
        setAiRecs(fallback);
      }
    } catch (err) {
      const fallback = products
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 3);
      setAiRecs(fallback);
    }
    setLoadingRecs(false);
  };

  if (!product) {
    return (
      <div className="mx-auto max-w-md text-center py-20 px-4">
        <h2 className="text-xl font-bold text-gray-950">Product Not Found</h2>
        <button onClick={() => setView('shop')} className="mt-4 rounded-full bg-gray-900 px-5 py-2 text-xs font-bold text-white">
          Return to Shop
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, qty, selectedVariant);
    alert(`Added ${qty}x ${product.name} (${selectedVariant}) to your cart.`);
  };

  const handleWishlistToggle = () => {
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Detail Block */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
        {/* Left Side: Image display */}
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-50 border border-gray-100">
          <img 
            src={product.image} 
            alt={product.name} 
            className="h-full w-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          {product.isNewArrival && (
            <span className="absolute left-4 top-4 rounded bg-gray-950 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              New Arrival
            </span>
          )}
        </div>

        {/* Right Side: details panel */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400 font-bold uppercase tracking-wider">
              <span>{product.category}</span>
              <span>{product.brand}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-950 leading-tight">
              {product.name}
            </h1>

            {/* Ratings Summary */}
            <div className="flex items-center gap-1.5 text-xs">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((num) => (
                  <Star 
                    key={num} 
                    className={`h-4 w-4 ${Math.round(product.rating) >= num ? 'fill-amber-400' : ''}`} 
                  />
                ))}
              </div>
              <span className="font-bold text-gray-900">{product.rating}</span>
              <span className="text-gray-400">({product.reviewsCount} verified reviews)</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-gray-950">${product.price.toFixed(2)}</span>
            {product.compareAtPrice && (
              <span className="text-base text-gray-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>

          {/* Short Description */}
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {/* Variants Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2 text-xs">
              <span className="font-bold text-gray-500 uppercase">Available Variants</span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-lg border px-4 py-2 font-semibold transition-all cursor-pointer ${selectedVariant === v ? 'border-gray-950 bg-gray-950 text-white shadow-sm' : 'border-gray-250 bg-white text-gray-600 hover:border-gray-900'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty & Add to Cart Controls */}
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-gray-100 text-xs">
            {product.stock > 0 ? (
              <>
                {/* Quantity adjuster */}
                <div className="flex items-center rounded-xl border border-gray-200 bg-white">
                  <button 
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-2.5 text-gray-500 hover:bg-gray-50 rounded-l-xl"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 font-bold text-gray-900 w-10 text-center">{qty}</span>
                  <button 
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="p-2.5 text-gray-500 hover:bg-gray-50 rounded-r-xl"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Cart Action */}
                <button
                  onClick={handleAddToCart}
                  className="flex-1 min-w-[150px] group flex items-center justify-center gap-2 rounded-xl bg-gray-900 py-3.5 font-bold text-white shadow hover:bg-gray-800 transition-all cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>
              </>
            ) : (
              <div className="w-full text-center rounded-xl bg-gray-50 border border-gray-200 py-3 font-semibold text-gray-400">
                Out of Stock
              </div>
            )}

            {/* Wishlist button */}
            <button
              onClick={handleWishlistToggle}
              className={`rounded-xl border p-3.5 flex items-center justify-center transition-all ${isWishlisted ? 'border-rose-200 bg-rose-50/50 text-rose-500' : 'border-gray-250 bg-white text-gray-400 hover:text-rose-500'}`}
              title="Add to Wishlist"
            >
              <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          {/* Logistics specs */}
          <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Truck className="h-4.5 w-4.5 text-gray-400" />
              <div>
                <p className="font-bold text-gray-900">Swift Logistics</p>
                <p className="text-[10px]">Express shipping available</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-gray-400" />
              <div>
                <p className="font-bold text-gray-900">Warranty Insured</p>
                <p className="text-[10px]">2-Year elite guard coverage</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gemini recommendation section */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-black tracking-tight text-gray-950">Intelligent AI Recommendations</h2>
        </div>
        
        {loadingRecs ? (
          <div className="flex justify-center items-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {aiRecs.map(rec => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        )}
      </div>

      {/* Ratings & Reviews block */}
      <div className="space-y-6">
        <h2 className="text-lg font-black tracking-tight text-gray-950 border-b border-gray-100 pb-3">Verified Buyer Reviews</h2>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 text-xs text-gray-500">
          {/* Average stars rating graphic */}
          <div className="lg:col-span-4 rounded-xl border border-gray-100 p-6 shadow-sm space-y-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Overall Rating</p>
            <p className="text-4xl font-black text-gray-950">{product.rating}</p>
            <div className="flex justify-center text-amber-400">
              {[1, 2, 3, 4, 5].map((num) => (
                <Star 
                  key={num} 
                  className={`h-4.5 w-4.5 ${Math.round(product.rating) >= num ? 'fill-amber-400' : ''}`} 
                />
              ))}
            </div>
            <p className="text-[10px] text-gray-400 font-mono">Based on {product.reviewsCount} customer experiences</p>
          </div>

          {/* Comments list */}
          <div className="lg:col-span-8 space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              <div className="divide-y divide-gray-100 space-y-4">
                {product.reviews.map((r) => (
                  <div key={r.id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{r.userName}</span>
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Verified Buyer</span>
                      </div>
                      <span className="text-[10px] text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <Star 
                          key={num} 
                          className={`h-3 w-3 ${r.rating >= num ? 'fill-amber-400' : ''}`} 
                        />
                      ))}
                    </div>

                    <p className="text-gray-600 leading-relaxed font-medium">
                      {r.comment}
                    </p>

                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-900 font-bold">
                        <ThumbsUp className="h-3 w-3" />
                        <span>Helpful ({r.likes || 2})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-gray-400">No reviews yet for this product. Be the first to share your experience!</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
