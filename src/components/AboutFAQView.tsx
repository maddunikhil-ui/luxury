import React from 'react';
import { ShieldCheck, HelpCircle, Truck, RefreshCw, PenTool, Sparkles } from 'lucide-react';

export const AboutFAQView: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      
      {/* Design Philosophy Header */}
      <div className="space-y-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-150 px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-500">
          <PenTool className="h-3 w-3" />
          <span>Zenith Lab Manifesto</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-950">
          Our Design Philosophy &amp; Mission
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed max-w-2xl mx-auto">
          We believe high-performance daily gear shouldn't sacrifice aesthetic cleanliness. Every workpiece in the Zenith suite is meticulously optimized in our design laboratories to combine modern durability with a Swiss minimalist vibe.
        </p>
      </div>

      {/* Philosophy Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs text-gray-500">
        <div className="space-y-3.5 border border-gray-100 p-6 rounded-2xl bg-white shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-gray-950">Meticulous Engineering</h3>
          <p className="leading-relaxed">From double-woven merino wools to high-resolution studio transducers, our product specifications are engineered without compromises.</p>
        </div>

        <div className="space-y-3.5 border border-gray-100 p-6 rounded-2xl bg-white shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-gray-950">Aesthetic Consistency</h3>
          <p className="leading-relaxed">Zenith curation follows a unified visual tone: neutral slates, off-whites, and charcoal scales that compose beautifully together.</p>
        </div>

        <div className="space-y-3.5 border border-gray-100 p-6 rounded-2xl bg-white shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white">
            <Truck className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-gray-950">Secure Stewardship</h3>
          <p className="leading-relaxed">Fully secure Stripe checkout encryptions paired with express shipping and transparent vertical tracking timelines.</p>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-8 border-t border-gray-150 pt-12">
        <div className="text-center space-y-1">
          <HelpCircle className="mx-auto h-7 w-7 text-gray-900" />
          <h2 className="text-xl font-bold text-gray-950">Frequently Asked Questions</h2>
          <p className="text-xs text-gray-400">Everything you need to know about Zenith orders</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-500">
          <div className="space-y-2 rounded-xl bg-gray-50 p-5 border border-gray-100">
            <h4 className="font-bold text-gray-950">How long is logistics transit?</h4>
            <p className="leading-relaxed">We offer standard ground transit (3-5 business days) which is completely free on all orders over $150. Premium Express shipping takes 1-2 business days with flat fee adjustments.</p>
          </div>

          <div className="space-y-2 rounded-xl bg-gray-50 p-5 border border-gray-100">
            <h4 className="font-bold text-gray-950">What is your return/refund policy?</h4>
            <p className="leading-relaxed">We provide a 30-day hassle-free return window on all verified genuine products. Items must be in their original packaging and condition to qualify for processing.</p>
          </div>

          <div className="space-y-2 rounded-xl bg-gray-50 p-5 border border-gray-100">
            <h4 className="font-bold text-gray-950">Are these workpieces genuine?</h4>
            <p className="leading-relaxed">Yes. All items on Zenith are directly supplied from authentic authorized brands and come standard with our elite 2-Year Zenith Guard warranty.</p>
          </div>

          <div className="space-y-2 rounded-xl bg-gray-50 p-5 border border-gray-100">
            <h4 className="font-bold text-gray-950">Is my transaction encrypted?</h4>
            <p className="leading-relaxed">Absolutely. All checkouts are processed via standard Secure Sockets Layer (SSL) encryption protocol and powered by industry-grade Stripe gateways.</p>
          </div>
        </div>
      </div>

    </div>
  );
};
