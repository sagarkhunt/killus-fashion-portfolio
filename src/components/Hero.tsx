import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles, CheckCircle2, Eye } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';
import { formatCategoryDisplayName, getValidDiscountPct } from '../services/excelService';

interface HeroSlideConfig {
  productId: string;
  badgePrefix: string;
  bgGradient: string;
}

const HERO_SLIDE_CONFIGS: HeroSlideConfig[] = [
  { productId: 'lotus-3618382', badgePrefix: '🔥 FEATURED OFFER', bgGradient: 'from-[#141B26] via-[#1D2736] to-[#111720]' },
  { productId: 'lotus-3619019', badgePrefix: '✨ BEST SELLER CO-ORD', bgGradient: 'from-[#1E1528] via-[#2D1B38] to-[#1A1C2E]' },
  { productId: 'lotus-3638316', badgePrefix: '💫 SPECIAL FESTIVE WEAR', bgGradient: 'from-[#131124] via-[#1E1435] to-[#121B2A]' },
  { productId: 'lotus-3618400', badgePrefix: '🌟 VIBRANT SUMMER SET', bgGradient: 'from-[#0F1E22] via-[#162D33] to-[#101B20]' },
  { productId: 'lotus-3638442', badgePrefix: '☀️ POPULAR CONTRAST SET', bgGradient: 'from-[#221B12] via-[#332415] to-[#1A1610]' },
];

export const Hero: React.FC = () => {
  const { setCurrentPage, setSelectedProduct, products } = useShop();

  const activeProducts = useMemo(
    () =>
      products.filter(
        (p) => p.isActive !== false && p.availabilityStatus !== 'Inactive' && p.availabilityStatus !== 'Deleted'
      ),
    [products]
  );

  const heroItems = useMemo(() => {
    if (activeProducts.length === 0) return [];
    const byId = new Map(activeProducts.map((p) => [p.id, p]));
    const selected = HERO_SLIDE_CONFIGS.map((cfg) => ({
      product: byId.get(cfg.productId),
      cfg,
    })).filter((entry): entry is { product: NonNullable<typeof entry.product>; cfg: HeroSlideConfig } => Boolean(entry.product));

    const sourceList =
      selected.length > 0
        ? selected
        : activeProducts.slice(0, 5).map((p, idx) => ({
            product: p,
            cfg: HERO_SLIDE_CONFIGS[idx % HERO_SLIDE_CONFIGS.length],
          }));

    return sourceList.map(({ product, cfg }, idx) => {
      const discountPct = getValidDiscountPct(product.price, product.originalPrice);
      return {
        id: idx + 1,
        product,
        image: resolveProductImage(product.image, product),
        badge: discountPct !== null && idx === 0 ? `🔥 ${discountPct}% OFF OFFER` : cfg.badgePrefix,
        title: product.name.split('|')[0].trim(),
        subtitle: product.description || product.name,
        price: `₹${product.price.toLocaleString('en-IN')}`,
        mrp:
          product.originalPrice && product.originalPrice > product.price
            ? `₹${product.originalPrice.toLocaleString('en-IN')}`
            : null,
        discount: discountPct !== null ? `${discountPct}% OFF` : null,
        category: product.subcategory || formatCategoryDisplayName(product.category),
        bgGradient: cfg.bgGradient,
      };
    });
  }, [activeProducts]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || heroItems.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroItems.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused, heroItems.length]);

  const safeIndex = heroItems.length > 0 ? currentIndex % heroItems.length : 0;
  const current = heroItems[safeIndex];
  if (!current) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + heroItems.length) % heroItems.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % heroItems.length);
  };

  return (
    <section
      className="relative min-h-[92vh] flex items-center pt-24 pb-14 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background with animated gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${current.bgGradient} transition-all duration-1000 ease-in-out`}
      />

      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/10 w-80 h-80 bg-[#E11D48]/15 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Text & Content */}
          <div className="lg:col-span-7 text-white space-y-6 text-center lg:text-left">
            {/* Store Badge */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 bg-[#E11D48] text-white text-xs font-display font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm">
                <Sparkles size={12} /> {current.badge}
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 text-white/90 text-xs font-display font-bold px-3.5 py-1.5 rounded-full border border-white/20 backdrop-blur-sm">
                ✨ Official Kids' Clothing Brand
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight leading-[1.1] text-white">
              {current.title}
            </h1>

            {/* Subtitle */}
            <p className="text-white/80 font-sans text-sm sm:text-base lg:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {current.subtitle}
            </p>

            {/* Pricing & Discount Highlights */}
            <div className="flex items-center justify-center lg:justify-start gap-4 pt-1">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-black text-3xl sm:text-4xl text-white">
                  {current.price}
                </span>
                {current.mrp && (
                  <span className="font-sans text-base sm:text-lg text-white/50 line-through">
                    {current.mrp}
                  </span>
                )}
              </div>
              {current.discount && (
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-display font-black px-3 py-1 rounded-full">
                  {current.discount}
                </span>
              )}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
              <button
                onClick={() => setCurrentPage('products')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black px-8 py-4 rounded-full text-sm transition-all duration-300 hover:-translate-y-0.5 shadow-lg hover:shadow-xl cursor-pointer"
              >
                <ShoppingBag size={18} />
                <span>Shop Collections</span>
              </button>

              <button
                onClick={() => setCurrentPage('products')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-display font-black px-7 py-4 rounded-full text-sm transition-all duration-300 border border-white/20 backdrop-blur-sm hover:scale-105 cursor-pointer"
              >
                <Sparkles size={16} className="text-amber-400" />
                <span>Explore All {activeProducts.length} Outfits</span>
              </button>
            </div>

            {/* Trust Points */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-2 text-xs font-display font-bold text-white/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" /> 100% Genuine Designer Outfits
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" /> Express Pan-India Delivery
              </span>
            </div>
          </div>

          {/* Right Column: Prominent Product Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              
              {/* Product Showcase Card */}
              <div className="relative rounded-3xl overflow-hidden bg-white p-4 sm:p-5 shadow-2xl border-4 border-white/30 flex flex-col items-center justify-between">
                
                {/* Top Badge Strip */}
                <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
                  <span className="bg-amber-100 text-amber-900 text-xs font-display font-black uppercase tracking-wider px-3.5 py-1 rounded-full">
                    {current.category}
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 text-xs font-display font-black px-3.5 py-1 rounded-full flex items-center gap-1">
                    ✨ Verified Quality
                  </span>
                </div>

                {/* FULL PRODUCT IMAGE - 2000x2000 Ultra-HD */}
                <div className="w-full aspect-square flex items-center justify-center my-2.5 overflow-hidden rounded-2xl bg-gray-50 shadow-inner p-2">
                  <img
                    key={current.image}
                    src={current.image}
                    alt={current.title}
                    onError={(e) => handleImgError(e)}
                    className="w-full h-full object-contain rounded-2xl transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>

                {/* Bottom Quick Look */}
                <div className="w-full pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-black text-2xl text-gray-900">{current.price}</span>
                    {current.mrp && (
                      <span className="text-xs font-sans text-gray-400 line-through">{current.mrp}</span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedProduct(current.product)}
                    className="inline-flex items-center gap-1.5 bg-[#FF9900] hover:bg-[#e68a00] text-white text-xs font-display font-black px-5 py-2.5 rounded-xl transition-all shadow-md hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Eye size={13} />
                    <span>Quick View</span>
                  </button>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Slider Controls Bottom */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10">
          <div className="flex items-center gap-2">
            {heroItems.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx ? 'w-8 bg-[#E11D48]' : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors backdrop-blur-sm"
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNext}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors backdrop-blur-sm"
              aria-label="Next slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
