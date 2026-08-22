import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, ShoppingBag, ExternalLink, Star, Sparkles, CheckCircle2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84?lp_asin=B0G825FPHH&ref_=ast_bln';

interface FeaturedHeroItem {
  id: number;
  image: string;
  badge: string;
  title: string;
  subtitle: string;
  price: string;
  mrp: string;
  discount: string;
  amazonUrl: string;
  category: string;
  ageGroup: string;
  bgGradient: string;
}

export const Hero: React.FC = () => {
  const { setCurrentPage } = useShop();

  const heroItems: FeaturedHeroItem[] = [
    {
      id: 1,
      image: '/assets/kids/amazon_prod_4.png',
      badge: '🔥 BEST SELLER ON AMAZON',
      title: "Girls' Black Knit Top & Cream Skirt Set",
      subtitle: "Trending sleeveless halter top paired with a chic buttoned cream wrap skirt. Premium stretch comfort fabric.",
      price: '₹409',
      mrp: '₹999',
      discount: '59% OFF',
      amazonUrl: 'https://www.amazon.in/Girls-Polyester-Spandex-Sleeveless-Clothing/dp/B0F89GY6Y1',
      category: "Girls' Co-ord Sets",
      ageGroup: '3–12 Years',
      bgGradient: 'from-[#131124] via-[#1E1435] to-[#121B2A]',
    },
    {
      id: 2,
      image: '/assets/kids/amazon_prod_5.png',
      badge: '✨ PARTY COLLECTION',
      title: "Girls' Stylish Beige Blazer Vest & Skirt Set",
      subtitle: "Runway-inspired sleeveless tailored blazer vest with matching wrap skort for birthdays & festive occasions.",
      price: '₹559',
      mrp: '₹1,559',
      discount: '64% OFF',
      amazonUrl: AMAZON_STORE_URL,
      category: "Girls' Blazer Sets",
      ageGroup: '4–12 Years',
      bgGradient: 'from-[#1E1528] via-[#2D1B38] to-[#1A1C2E]',
    },
    {
      id: 3,
      image: '/assets/kids/amazon_prod_10.png',
      badge: '💫 ONE-SHOULDER TREND',
      title: "Girls' Mint Green One-Shoulder Blazer Dress",
      subtitle: "Chic asymmetric one-shoulder notch lapel blazer dress with wrap skirt in pastel mint green.",
      price: '₹559',
      mrp: '₹1,559',
      discount: '64% OFF',
      amazonUrl: AMAZON_STORE_URL,
      category: "One-Shoulder Sets",
      ageGroup: '3–10 Years',
      bgGradient: 'from-[#0F1E22] via-[#162D33] to-[#101B20]',
    },
    {
      id: 4,
      image: '/assets/kids/amazon_prod_1.png',
      badge: '🌟 BOYS FORMAL WEAR',
      title: "Boys' Star Printed Shirt & Black Pant Set",
      subtitle: "Smart printed full-sleeve shirt paired with tailored black trousers. Soft breathable cotton for party wear.",
      price: '₹369',
      mrp: '₹999',
      discount: '63% OFF',
      amazonUrl: AMAZON_STORE_URL,
      category: "Boys' Sets",
      ageGroup: '2–8 Years',
      bgGradient: 'from-[#141B26] via-[#1D2736] to-[#111720]',
    },
    {
      id: 5,
      image: '/assets/kids/amazon_prod_8.png',
      badge: '☀️ SUMMER FAVORITE',
      title: "Girls' Sunshine Yellow Polo Top & Floral Skirt",
      subtitle: "Bright ribbed polo collar top with vibrant sunflower yellow daisy floral skirt for sunny playdates.",
      price: '₹389',
      mrp: '₹999',
      discount: '61% OFF',
      amazonUrl: AMAZON_STORE_URL,
      category: "Ribbed & Floral Sets",
      ageGroup: '2–9 Years',
      bgGradient: 'from-[#221B12] via-[#332415] to-[#1A1610]',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroItems.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused, heroItems.length]);

  const handlePrev = () =>
    setCurrentIndex((prev) => (prev === 0 ? heroItems.length - 1 : prev - 1));
  const handleNext = () =>
    setCurrentIndex((prev) => (prev + 1) % heroItems.length);

  const scrollDown = () => {
    const el = document.getElementById('categories-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const current = heroItems[currentIndex];

  return (
    <section
      className={`relative min-h-[90vh] sm:min-h-screen flex items-center pt-24 pb-16 overflow-hidden bg-gradient-to-br ${current.bgGradient} transition-colors duration-1000 group`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient Lighting Orbs */}
      <div className="absolute top-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-[#FF9900]/12 blur-[100px] pointer-events-none animate-float" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-amber-400/8 blur-[90px] pointer-events-none" />

      {/* Navigation Arrows */}
      <button
        onClick={handlePrev}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-[#FF9900] text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-2xl"
        aria-label="Previous product"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/40 hover:bg-[#FF9900] text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-2xl"
        aria-label="Next product"
      >
        <ChevronRight size={22} />
      </button>

      {/* Main Container */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 w-full py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Product Information */}
          <div className="lg:col-span-7 text-left space-y-5">
            {/* Category & Badge Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 bg-[#FF9900]/25 border border-[#FF9900]/50 text-[#FFB800] text-xs font-display font-black uppercase tracking-ultra px-4 py-1.5 rounded-full shadow-sm">
                <Sparkles size={13} />
                <span>{current.badge}</span>
              </span>
              <span className="text-xs font-display font-bold text-white/75 bg-white/10 px-3 py-1 rounded-full border border-white/10">
                👶 Age: {current.ageGroup}
              </span>
            </div>

            {/* Product Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-display font-black text-white leading-tight tracking-tight drop-shadow-md">
              {current.title}
            </h1>

            {/* Subtitle Description */}
            <p className="text-white/85 font-sans text-base sm:text-lg leading-relaxed max-w-lg font-normal">
              {current.subtitle}
            </p>

            {/* Price, Discount & Amazon Rating Bar */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 max-w-md shadow-lg">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display font-black text-3xl sm:text-4xl text-white">{current.price}</span>
                <span className="text-sm font-sans text-white/50 line-through">{current.mrp}</span>
                <span className="bg-[#FF9900] text-white text-xs font-black font-display px-2.5 py-1 rounded-full shadow-sm">
                  {current.discount}
                </span>
              </div>
              <div className="flex items-center gap-1 text-amber-400 font-display font-black text-xs pl-4 border-l border-white/20">
                <Star size={15} fill="currentColor" />
                <span>4.8 on Amazon</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-1">
              <a
                href={current.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black px-8 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-amazon"
              >
                <ExternalLink size={18} />
                Buy on Amazon India
              </a>
              <button
                onClick={() => setCurrentPage('products')}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-display font-bold px-7 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1"
              >
                <ShoppingBag size={18} />
                View All Outfits
              </button>
            </div>

            {/* Highlights Checkpoints */}
            <div className="flex items-center gap-6 pt-2 text-xs font-display font-bold text-white/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" /> 100% Genuine Kids Wear
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" /> Fast Amazon Prime Delivery
              </span>
            </div>
          </div>

          {/* Right Column: Prominent Product Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              
              {/* Product Showcase Card */}
              <div className="relative rounded-3xl overflow-hidden bg-white p-4 sm:p-5 shadow-2xl border-4 border-white/40 flex flex-col items-center justify-between">
                
                {/* Top Badge Strip */}
                <div className="w-full flex items-center justify-between pb-3 border-b border-gray-100">
                  <span className="bg-amber-100 text-amber-900 text-xs font-display font-black uppercase tracking-wider px-3.5 py-1 rounded-full">
                    {current.category}
                  </span>
                  <span className="bg-[#FF9900]/15 text-[#e68a00] text-xs font-display font-black px-3.5 py-1 rounded-full flex items-center gap-1">
                    🛒 Amazon Prime
                  </span>
                </div>

                {/* FULL PRODUCT IMAGE - FILLS ENTIRE BOX EDGE TO EDGE */}
                <div className="w-full aspect-[3/3.6] flex items-center justify-center my-2.5 overflow-hidden rounded-2xl bg-gray-50 shadow-inner">
                  <img
                    key={current.image}
                    src={current.image}
                    alt={current.title}
                    className="w-full h-full object-cover object-top rounded-2xl transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>

                {/* Bottom Quick Look */}
                <div className="w-full pt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-black text-2xl text-gray-900">{current.price}</span>
                    <span className="text-xs font-sans text-gray-400 line-through">{current.mrp}</span>
                  </div>
                  <a
                    href={current.amazonUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#FF9900] hover:bg-[#e68a00] text-white text-xs font-display font-black px-5 py-2.5 rounded-xl transition-all shadow-amazon hover:-translate-y-0.5"
                  >
                    <span>Buy on Amazon</span>
                    <ExternalLink size={13} />
                  </a>
                </div>

              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
        {heroItems.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`transition-all duration-300 rounded-full ${
              idx === currentIndex
                ? 'w-9 h-3 bg-[#FF9900]'
                : 'w-3 h-3 bg-white/40 hover:bg-white'
            }`}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <button
        onClick={scrollDown}
        className="absolute bottom-3 right-8 z-20 hidden md:flex items-center gap-1.5 text-white/70 hover:text-white transition-colors text-xs font-display font-bold uppercase tracking-wider"
        aria-label="Scroll down"
      >
        <span>Scroll Down</span>
        <ChevronDown size={16} />
      </button>
    </section>
  );
};
