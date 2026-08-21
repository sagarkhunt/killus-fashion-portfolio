import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const BrandStory: React.FC = () => {
  const { setCurrentPage } = useShop();

  return (
    <section className="py-20 bg-white border-t border-killus-ivory-dark overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column: Editorial Craftsmanship Image */}
          <div className="relative group">
            <div className="relative aspect-[4/3] rounded-sm overflow-hidden shadow-2xl border border-gray-200">
              <img
                src="/assets/sarees/craftsmanship.jpg"
                alt="KILLUS FASHION Artisan Craftsmanship"
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-killus-black/40 via-transparent to-transparent opacity-60" />
            </div>

            {/* Overlapping Floating Quote Card */}
            <div className="absolute -bottom-6 -right-6 hidden sm:block bg-killus-black text-white p-6 rounded-sm max-w-xs shadow-2xl border border-white/10">
              <p className="font-serif italic text-sm text-killus-ivory leading-relaxed mb-2">
                "A saree is not merely six yards of fabric; it is a canvas of Indian soul, grace and heirloom memories."
              </p>
              <span className="text-[10px] uppercase tracking-ultra font-sans text-killus-gold font-bold block">
                — KILLUS FASHION ATELIER
              </span>
            </div>
          </div>

          {/* Right Column: Editorial Narrative */}
          <div className="flex flex-col items-start">
            <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
              THE KILLUS STORY
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-killus-black font-normal tracking-tight mb-6 leading-tight">
              Where Tradition Meets Contemporary Fashion
            </h2>

            <div className="w-16 h-0.5 bg-killus-red mb-6" />

            <p className="text-gray-700 font-sans text-base leading-relaxed mb-6">
              KILLUS FASHION celebrates the rich heritage of Indian textiles through carefully curated sarees that fuse time-honored weaving traditions with modern aesthetic sensibilities.
            </p>

            <p className="text-gray-600 font-sans text-sm leading-relaxed mb-8">
              Founded with a passion for authentic craftsmanship, every saree in our boutique is chosen for its lustrous silk quality, intricate gold zari work, and graceful drape that empowers the modern woman.
            </p>

            {/* Key Value Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 w-full font-sans text-xs font-semibold text-killus-black">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-killus-red" />
                <span>100% Handloom Certified Silk</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-killus-red" />
                <span>Master Artisan Heritage Weaves</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-killus-red" />
                <span>Custom Blouse Tailoring Assistance</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-killus-red" />
                <span>Pan-India Doorstep Delivery</span>
              </div>
            </div>

            {/* Button */}
            <button
              onClick={() => setCurrentPage('about')}
              className="inline-flex items-center gap-3 bg-killus-black hover:bg-killus-red text-white text-xs uppercase tracking-ultra font-bold px-8 py-3.5 rounded-sm transition-all duration-300 shadow-md group"
            >
              <span>About KILLUS FASHION</span>
              <ArrowRight size={16} className="transform group-hover:translate-x-1.5 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
