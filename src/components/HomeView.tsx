import React from 'react';
import { useApp } from '../AppContext';
import { Hero } from './Hero';
import { ProductCard } from './ProductCard';
import { Sparkles, TrendingUp, Compass, ArrowRight, Star } from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    products,
    categories,
    brands,
    setView,
    setSearchQuery
  } = useApp();

  const featured = products.slice(0, 4);
  const bestSellers = products.filter(p => p.rating >= 4.8).slice(0, 4);
  const newArrivals = products.filter(p => p.isNewArrival).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Banner component */}
      <Hero />

      {/* Category Pills list slider */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5 justify-center sm:justify-start">
          <Compass className="h-4 w-4" />
          <span>Curated Hubs</span>
        </h2>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <button 
            onClick={() => { setSearchQuery(''); setView('shop'); }}
            className="rounded-full border border-gray-200 bg-white px-5 py-2 text-xs font-semibold text-gray-700 hover:border-gray-950 hover:text-gray-950 transition-all cursor-pointer"
          >
            All Collections
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => { setSearchQuery(c.name); setView('shop'); }}
              className="rounded-full border border-gray-100 bg-gray-50/50 px-5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 hover:text-gray-950 transition-all cursor-pointer"
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-end border-b border-gray-100 pb-3">
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight text-gray-950 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <span>Featured Workpieces</span>
            </h2>
            <p className="text-xs text-gray-400">Handpicked meticulously by Zenith curators for elite aesthetics</p>
          </div>
          <button 
            onClick={() => setView('shop')}
            className="group flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950"
          >
            <span>See All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Summer Sale Ribbon Campaign */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white p-8 sm:p-12 shadow-lg flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="rounded bg-white/20 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-white">Campaign Flash Sale</span>
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">Take 10% Off Your Initial Order</h3>
          <p className="text-xs text-amber-50 max-w-md">Activate Zenith access today. Enter coupon code <strong className="font-mono bg-white/10 px-1.5 py-0.5 rounded">WELCOME10</strong> during your cart checkout review.</p>
        </div>
        <button 
          onClick={() => setView('shop')}
          className="rounded-full bg-white text-gray-950 font-bold px-6 py-3 text-xs shadow-md hover:bg-amber-50 hover:shadow-lg transition-all shrink-0 cursor-pointer"
        >
          Activate Discount Now
        </button>
      </div>

      {/* New Arrivals Grid */}
      <div className="space-y-6">
        <div className="flex justify-between items-end border-b border-gray-100 pb-3">
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight text-gray-950">New Releases</h2>
            <p className="text-xs text-gray-400">The freshest arrivals, updated hours ago from our design lab</p>
          </div>
          <button 
            onClick={() => setView('shop')}
            className="group flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950"
          >
            <span>See All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Curated Best Sellers Grid */}
      <div className="space-y-6">
        <div className="flex justify-between items-end border-b border-gray-100 pb-3">
          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tight text-gray-950 flex items-center gap-1.5">
              <TrendingUp className="h-5 w-5 text-gray-900" />
              <span>Best Sellers Hub</span>
            </h2>
            <p className="text-xs text-gray-400">Tested, trusted, and highly rated products with absolute ratings</p>
          </div>
          <button 
            onClick={() => setView('shop')}
            className="group flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-950"
          >
            <span>See All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Testimonials Review panel */}
      <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1 max-w-md mx-auto">
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-500">Customer Feedbacks</h3>
          <h4 className="text-lg font-bold text-gray-950">What our community is sharing</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-500">
          <div className="space-y-3.5 border border-gray-50 p-5 rounded-xl bg-gray-50/20">
            <div className="flex gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map(n => <Star key={n} className="h-3.5 w-3.5 fill-amber-400" />)}
            </div>
            <p className="leading-relaxed">"The Merino Wool Knit Hoodie fits perfectly. It's incredibly warm yet breathes wonderfully during active commutes. Incredible craftsmanship!"</p>
            <p className="font-bold text-gray-900 font-sans">Marcus Vance &bull; Seattle</p>
          </div>

          <div className="space-y-3.5 border border-gray-50 p-5 rounded-xl bg-gray-50/20">
            <div className="flex gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map(n => <Star key={n} className="h-3.5 w-3.5 fill-amber-400" />)}
            </div>
            <p className="leading-relaxed">"Outstanding audio resolution on the Zenith Studio Over-Ear headphones. The active noise cancellation handles busy coffee shop environments flawlessly."</p>
            <p className="font-bold text-gray-900 font-sans">Sarah Lin &bull; San Francisco</p>
          </div>

          <div className="space-y-3.5 border border-gray-50 p-5 rounded-xl bg-gray-50/20">
            <div className="flex gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map(n => <Star key={n} className="h-3.5 w-3.5 fill-amber-400" />)}
            </div>
            <p className="leading-relaxed">"Shipping took only 2 days. The premium packaging felt like unboxing a high-end luxury mechanical timepiece. Strongly recommend Zenith."</p>
            <p className="font-bold text-gray-900 font-sans">Elena Rostova &bull; Boston</p>
          </div>
        </div>
      </div>

    </div>
  );
};
