import React from 'react';
import { useApp } from '../AppContext';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setView, settings } = useApp();

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-100 bg-gray-50/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:gap-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <span className="flex items-center gap-2 text-lg font-bold tracking-tight text-gray-950">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 text-white font-mono font-black text-sm">
                Z
              </span>
              <span>ZENITH</span>
            </span>
            <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
              Meticulous engineering, aesthetic consistency, and luxurious durability. We offer curated workpieces for modern professionals, creatives, and athletes.
            </p>
          </div>

          {/* Catalog Col */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Shopping</h3>
            <ul className="mt-4 space-y-2 text-xs text-gray-600">
              <li><button onClick={() => setView('shop')} className="hover:text-gray-900 transition-colors">All Products</button></li>
              <li><button onClick={() => setView('shop')} className="hover:text-gray-900 transition-colors">Best Sellers</button></li>
              <li><button onClick={() => setView('shop')} className="hover:text-gray-900 transition-colors">New Arrivals</button></li>
              <li><button onClick={() => setView('shop')} className="hover:text-gray-900 transition-colors">Exclusive Offers</button></li>
            </ul>
          </div>

          {/* Corporate / Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Company</h3>
            <ul className="mt-4 space-y-2 text-xs text-gray-600">
              <li><button onClick={() => setView('faq-about')} className="hover:text-gray-900 transition-colors">About Our Design Philosophy</button></li>
              <li><button onClick={() => setView('faq-about')} className="hover:text-gray-900 transition-colors">Frequently Asked Questions</button></li>
              <li><button onClick={() => setView('faq-about')} className="hover:text-gray-900 transition-colors">Privacy & Terms Policy</button></li>
              <li><a href="https://stripe.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-gray-900 transition-colors">Stripe Checkout <ExternalLink className="h-3 w-3" /></a></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Inquiries</h3>
            <div className="mt-4 space-y-3 text-xs text-gray-500">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{settings?.contactInfo.email || 'support@zenithsuite.com'}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                <span>{settings?.contactInfo.phone || '+1 (800) 555-0142'}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
                <span>{settings?.contactInfo.address || '450 Summit Way, Suite 300, San Francisco, CA 94107'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-12 border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-gray-400 font-mono">
            &copy; {currentYear} ZENITH SUITE INC. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-4 text-[10px] text-gray-400 font-mono">
            <button className="hover:underline">SECURE ENCRYPTION (AES-256)</button>
            <span>&bull;</span>
            <button className="hover:underline">STRIPE VERIFIED</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
