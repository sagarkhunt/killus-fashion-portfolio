import React from 'react';
import { ExternalLink, Star, Package, ShieldCheck, Truck } from 'lucide-react';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84';

const highlights = [
  { icon: <Star size={18} className="text-[#FF9900]" />, text: 'Verified Amazon Seller' },
  { icon: <Truck size={18} className="text-[#FF9900]" />, text: 'Fast Pan-India Delivery' },
  { icon: <ShieldCheck size={18} className="text-[#FF9900]" />, text: 'Secure & Easy Checkout' },
  { icon: <Package size={18} className="text-[#FF9900]" />, text: 'Hassle-free Returns' },
];

export const AmazonBanner: React.FC = () => {
  return (
    <section className="py-14 bg-gradient-to-r from-[#1a1a2e] via-[#16213e] to-[#0f3460] relative overflow-hidden">
      {/* Decorative glow */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-[#FF9900]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-killus-coral/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left: Text */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-[#FF9900]/20 border border-[#FF9900]/40 text-[#FF9900] text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-4">
              🛒 Available on Amazon India
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-black text-white mb-3 leading-tight">
              Shop the Full Collection on Amazon
            </h3>
            <p className="text-white/65 font-sans text-sm max-w-md">
              All Killu's Fashion products are available on Amazon India. Shop with confidence — easy returns, secure payment, and fast delivery.
            </p>
          </div>

          {/* Right: Highlights + CTA */}
          <div className="flex flex-col items-center lg:items-end gap-5 w-full lg:w-auto">
            {/* Trust highlights */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
              {highlights.map((item, i) => (
                <div key={i} className="flex items-center gap-2 bg-white/8 border border-white/15 rounded-xl px-3 py-2.5">
                  {item.icon}
                  <span className="text-white/80 font-sans text-[11px] font-semibold">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Amazon CTA */}
            <a
              href={AMAZON_STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black px-9 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-amazon w-full max-w-xs justify-center"
            >
              <ExternalLink size={20} />
              Visit Amazon Store
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
