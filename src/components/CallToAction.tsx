import React from 'react';
import { useShop } from '../context/ShopContext';
import { ShoppingBag, MessageCircle } from 'lucide-react';

export const CallToAction: React.FC = () => {
  const { setCurrentPage, sendWhatsAppEnquiry } = useShop();

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Multi-color gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-killus-black via-[#1e1535] to-[#0d1a2e]" />

      {/* Decorative circles */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 rounded-full bg-[#E11D48]/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-60 h-60 rounded-full bg-killus-sky/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 w-40 h-40 rounded-full bg-killus-gold/10 blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-[#E11D48]/20 border border-[#E11D48]/40 text-[#E11D48] text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-6">
          🛍️ Shop Kids' Collection
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-white mb-6 leading-tight">
          Find the Perfect Outfit for
          <br />
          <span className="text-[#E11D48]">Your Little Star ⭐</span>
        </h2>

        <p className="text-white/75 font-sans text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          Browse our vibrant collection of kids' clothing — from playful ribbed co-ords to stunning party dresses. All crafted with premium soft fabrics and great deals!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
          {/* Browse Collection Primary */}
          <button
            onClick={() => setCurrentPage('products')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#E11D48] hover:bg-[#BE123C] text-white font-display font-black px-9 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-lg cursor-pointer"
          >
            <ShoppingBag size={20} />
            <span>Explore All 65+ Outfits</span>
          </button>

          {/* WhatsApp */}
          <button
            onClick={() => sendWhatsAppEnquiry(undefined, "Hello Killu's Fashion! 👋 I visited your website and I'd love to know more about your kids' clothing collection.")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold px-7 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-lg cursor-pointer"
          >
            <MessageCircle size={20} />
            <span>WhatsApp Us</span>
          </button>
        </div>

        {/* Trust badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-white/50 font-sans text-xs">
          <span className="flex items-center gap-1.5">✅ 100% Genuine Designer Wear</span>
          <span className="flex items-center gap-1.5">🚚 Pan-India Fast Delivery</span>
          <span className="flex items-center gap-1.5">🔒 Verified Quality</span>
          <span className="flex items-center gap-1.5">✨ 65+ Exclusive Styles</span>
        </div>
      </div>
    </section>
  );
};
