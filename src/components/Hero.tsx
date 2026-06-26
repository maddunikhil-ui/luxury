import React from 'react';
import { useApp } from '../AppContext';
import { Sparkles, ArrowRight, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';

export const Hero: React.FC = () => {
  const { setView, settings } = useApp();

  const title = settings?.homeBanner.title || 'Precision Luxury Meets Future Engineering';
  const subtitle = settings?.homeBanner.subtitle || 'Elevate your daily workflows and athletic performance with our premium modern catalog.';
  const bgImage = settings?.homeBanner.bgImage || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&auto=format&fit=crop&q=80';
  const ctaText = settings?.homeBanner.ctaText || 'Explore Collection';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gray-900 text-white min-h-[480px] flex items-center px-6 sm:px-12 lg:px-20 py-16 shadow-2xl">
      {/* Background with overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={bgImage} 
          alt="Luxury store header" 
          className="h-full w-full object-cover object-center opacity-40 filter scale-105 transition-all duration-700 hover:scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-2xl space-y-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
          <span className="text-amber-100 uppercase tracking-widest text-[10px]">Summer Premium Drop</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-white">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-lg">
          {subtitle}
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <button 
            onClick={() => setView('shop')}
            className="group flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-gray-950 shadow-md transition-all hover:bg-gray-100 hover:shadow-lg cursor-pointer"
          >
            <span>{ctaText}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          
          <button 
            onClick={() => setView('faq-about')}
            className="rounded-full border border-white/20 px-6 py-3 text-xs font-bold text-white transition-all hover:bg-white/5"
          >
            Our Philosophy
          </button>
        </div>

        {/* Feature badges */}
        <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/10 max-w-xl">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Security</p>
              <p className="text-xs font-medium text-white">Stripe Checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Shipping</p>
              <p className="text-xs font-medium text-white">Express 2-Day</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
              <HeartHandshake className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Warranty</p>
              <p className="text-xs font-medium text-white">2-Year Guard</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
