import React from 'react';
import { useShop } from '../context/ShopContext';
import { ExternalLink, ShoppingBag, MessageCircle } from 'lucide-react';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84';

export const CallToAction: React.FC = () => {
  const { setCurrentPage, sendWhatsAppEnquiry } = useShop();

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Multi-color gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-killus-black via-[#1e1535] to-[#0d1a2e]" />

      {/* Decorative circles */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 rounded-full bg-killus-coral/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-60 h-60 rounded-full bg-killus-sky/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 w-40 h-40 rounded-full bg-killus-gold/10 blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-killus-coral/20 border border-killus-coral/40 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-6">
          🛍️ Shop Kids' Collection
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-white mb-6 leading-tight">
          Find the Perfect Outfit for
          <br />
          <span className="text-killus-coral">Your Little Star ⭐</span>
        </h2>

        <p className="text-white/75 font-sans text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          Browse our vibrant collection of kids' clothing — from playful everyday outfits to stunning party dresses. All available on Amazon India with fast delivery!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
          {/* Shop on Amazon */}
          <a
            href={AMAZON_STORE_URL}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-bold px-9 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-amazon group"
          >
            <ExternalLink size={20} />
            <span>Shop on Amazon</span>
          </a>

          {/* Browse Collection */}
          <button
            onClick={() => setCurrentPage('products')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-white/10 hover:bg-killus-coral border border-white/20 hover:border-killus-coral text-white font-display font-bold px-9 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 group"
          >
            <ShoppingBag size={20} />
            <span>Browse Collection</span>
          </button>

          {/* WhatsApp */}
          <button
            onClick={() => sendWhatsAppEnquiry(undefined, "Hello Killu's Fashion! 👋 I'd love to know more about your kids' clothing collection and how to order.")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold px-7 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-lg"
          >
            <MessageCircle size={20} />
            <span>WhatsApp Us</span>
          </button>
        </div>

        {/* Trust badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-white/50 font-sans text-xs">
          <span className="flex items-center gap-1.5">✅ Amazon Seller</span>
          <span className="flex items-center gap-1.5">🚚 Pan-India Delivery</span>
          <span className="flex items-center gap-1.5">🔒 Secure Payments</span>
          <span className="flex items-center gap-1.5">↩️ Easy Returns</span>
        </div>
      </div>
    </section>
  );
};
