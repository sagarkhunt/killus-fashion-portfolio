import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, MessageCircle } from 'lucide-react';

export const CallToAction: React.FC = () => {
  const { setCurrentPage, sendWhatsAppEnquiry } = useShop();

  return (
    <section className="py-24 bg-killus-black text-white relative overflow-hidden">
      {/* Background Subtle Accent Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-killus-red/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <span className="text-killus-gold text-xs font-sans font-bold uppercase tracking-ultra block mb-3">
          START YOUR LUXURY SHOPPING EXPERIENCE
        </span>

        <h2 className="text-3xl sm:text-5xl md:text-6xl font-serif font-light tracking-tight mb-6 leading-tight">
          Find Your Perfect <span className="italic font-normal text-killus-ivory">Saree</span>
        </h2>

        <p className="text-white/75 font-sans text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
          Explore our curated saree collection and discover a style handcrafted to bring timeless beauty and royal elegance to your special moments.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <button
            onClick={() => setCurrentPage('products')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-killus-red hover:bg-killus-red-dark text-white font-sans text-xs uppercase tracking-ultra font-bold px-9 py-4 rounded-sm transition-all duration-300 transform hover:-translate-y-0.5 shadow-dark-glow group"
          >
            <span>Shop Collection</span>
            <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => sendWhatsAppEnquiry(undefined, "Hello KILLUS FASHION! I would like to consult with your saree styling expert.")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs uppercase tracking-ultra font-semibold px-8 py-4 rounded-sm transition-all duration-300 shadow-md"
          >
            <MessageCircle size={18} />
            <span>Chat on WhatsApp</span>
          </button>
        </div>
      </div>
    </section>
  );
};
