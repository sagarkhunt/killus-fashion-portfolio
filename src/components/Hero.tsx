import React from 'react';
import { useShop } from '../context/ShopContext';
import { ChevronDown, ArrowRight, Sparkles } from 'lucide-react';

export const Hero: React.FC = () => {
  const { setCurrentPage } = useShop();

  const scrollToCategories = () => {
    const el = document.getElementById('categories-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden bg-killus-black text-white">
      {/* Background Image Container */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/sarees/hero_banner.jpg"
          alt="KILLUS FASHION Premium Saree Heritage"
          className="w-full h-full object-cover object-center opacity-60 scale-105 transition-transform duration-1000 transform hover:scale-100"
        />
        {/* Subtle Dark Luxury Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-killus-black via-killus-black/40 to-killus-black/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-killus-black/80 via-transparent to-killus-black/80" />
      </div>

      {/* Hero Content Overlay */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Luxury Badge Accent */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6 animate-fade-in">
          <Sparkles size={14} className="text-killus-gold" />
          <span className="text-[11px] uppercase tracking-ultra font-sans font-semibold text-killus-gold">
            The Autumn / Winter Saree Collection 2026
          </span>
        </div>

        {/* Brand Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-light tracking-tight leading-[1.08] mb-6 text-white text-shadow">
          Elegance Woven Into <br className="hidden sm:block" />
          <span className="italic font-normal text-killus-ivory relative inline-block">
            Every Saree
            <span className="absolute bottom-1 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-killus-red to-transparent opacity-80" />
          </span>
        </h1>

        {/* Elegant Supporting Narrative */}
        <p className="max-w-2xl text-base sm:text-lg md:text-xl font-sans font-light text-white/80 leading-relaxed mb-10 text-balance">
          Discover beautifully crafted Banarasi, Kanjivaram, and designer sarees tailored to celebrate timeless Indian heritage, modern poise, and your most unforgettable moments.
        </p>

        {/* Dual Primary & Secondary CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full sm:w-auto">
          <button
            onClick={() => setCurrentPage('products')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-killus-red hover:bg-killus-red-dark text-white font-sans text-xs uppercase tracking-ultra font-bold px-8 py-4 rounded-sm transition-all duration-300 transform hover:-translate-y-1 shadow-dark-glow group"
          >
            <span>Explore Collection</span>
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => setCurrentPage('about')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-sans text-xs uppercase tracking-ultra font-semibold px-8 py-4 rounded-sm border border-white/25 transition-all duration-300 backdrop-blur-sm"
          >
            Discover Our Story
          </button>
        </div>

        {/* Decorative Features Strip */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-white/15 w-full max-w-4xl text-center text-xs uppercase tracking-widest text-white/70 font-sans">
          <div>Handcrafted Zari</div>
          <div>Pure Mulberry Silk</div>
          <div>Bespoke Draping</div>
          <div>Pan-India Delivery</div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <button
        onClick={scrollToCategories}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 hover:text-white flex flex-col items-center gap-1 transition-colors cursor-pointer animate-bounce"
        aria-label="Scroll to categories"
      >
        <span className="text-[10px] uppercase tracking-ultra font-sans">Scroll</span>
        <ChevronDown size={18} />
      </button>
    </section>
  );
};
