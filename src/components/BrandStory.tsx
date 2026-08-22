import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, CheckCircle2, ExternalLink, Star } from 'lucide-react';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84?lp_asin=B0G825FPHH&ref_=ast_bln';

export const BrandStory: React.FC = () => {
  const { setCurrentPage } = useShop();

  return (
    <section className="py-16 sm:py-20 bg-white border-t border-gray-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left Column: Kids Image */}
          <div className="relative group">
            <div className="relative aspect-[4/3] bg-gradient-to-b from-amber-50/40 to-white p-3 sm:p-4 rounded-3xl overflow-hidden shadow-kids-card border border-amber-200/60 flex items-center justify-center">
              <img
                src="/assets/kids/amazon_prod_4.png"
                alt="Killu's Fashion Kids Wear"
                className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-700 drop-shadow-md"
              />
            </div>

            {/* Floating Stat Card */}
            <div className="absolute -bottom-5 -right-4 sm:-right-6 hidden sm:block bg-white border-2 border-amber-400 text-gray-900 p-5 rounded-2xl max-w-[210px] shadow-lg">
              <p className="font-display font-black text-3xl text-[#FF9900] mb-0.5">500+</p>
              <p className="font-sans text-xs text-gray-700 font-bold leading-snug">Happy kids dressed in our styles every month 🎉</p>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -left-4 hidden sm:flex items-center gap-1.5 bg-[#FF9900] text-white px-4 py-2 rounded-full shadow-lg font-display font-black text-xs uppercase tracking-wider">
              <Star size={13} fill="currentColor" /> Amazon Verified Store
            </div>
          </div>

          {/* Right Column: Brand Narrative */}
          <div className="flex flex-col items-start">
            <span className="inline-block bg-amber-100 border border-amber-300 text-amber-900 text-xs font-display font-black uppercase tracking-ultra px-4 py-1 rounded-full mb-4 shadow-xs">
              ✨ THE KILLU'S STORY
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-gray-900 leading-tight mb-4">
              Dressing Up Little Ones with{' '}
              <span className="text-[#FF9900]">Love &amp; Style</span>
            </h2>

            <div className="w-16 h-1 bg-[#FF9900] rounded-full mb-6" />

            <p className="text-gray-800 font-sans text-base leading-relaxed mb-4 font-medium">
              Killu's Fashion was born from a simple belief — <strong className="text-gray-900">every child deserves to look and feel amazing.</strong> We design playful, comfortable, and trendy kids' clothing that celebrates childhood with color, creativity, and confidence.
            </p>

            <p className="text-gray-700 font-sans text-sm leading-relaxed mb-7 font-normal">
              From matching co-ord sets that make mornings easy, to gorgeous party dresses that make moments magical — our entire collection is crafted with premium fabrics and thoughtful designs that parents trust and kids love.
            </p>

            {/* Checkpoints */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8 w-full font-sans text-sm font-bold text-gray-800">
              {[
                'Soft, skin-friendly fabrics',
                'Age-appropriate & stylish',
                'Vibrant, fade-resistant colors',
                'Easy wash & durable stitching',
                'Available on Amazon India',
                'WhatsApp support available',
              ].map((point, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setCurrentPage('about')}
                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-[#FF9900] text-white font-display font-black px-7 py-3.5 rounded-full text-sm transition-all duration-300 shadow-md group"
              >
                <span>Read Full Story</span>
                <ArrowRight size={16} className="transform group-hover:translate-x-1.5 transition-transform duration-300" />
              </button>
              <a
                href={AMAZON_STORE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black px-7 py-3.5 rounded-full text-sm transition-all duration-300 shadow-amazon"
              >
                <ExternalLink size={16} />
                Shop on Amazon
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
