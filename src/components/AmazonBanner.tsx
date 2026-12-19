import React from 'react';
import { ShoppingBag, Star, Package, ShieldCheck, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { getValidDiscountPct } from '../services/excelService';

export const AmazonBanner: React.FC = () => {
  const { setCurrentPage, products } = useShop();

  const activeProducts = products.filter(
    (p) => p.isActive !== false && p.availabilityStatus !== 'Inactive' && p.availabilityStatus !== 'Deleted'
  );
  const prices = activeProducts.map((p) => p.price).filter((p) => p > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  const maxDiscount = activeProducts.reduce((max, p) => {
    const pct = getValidDiscountPct(p.price, p.originalPrice);
    return pct !== null && pct > max ? pct : max;
  }, 0);

  const highlights = [
    { icon: <Star size={18} className="text-[#E11D48]" />, text: 'Official Brand Store' },
    { icon: <Truck size={18} className="text-[#E11D48]" />, text: 'Pan-India Fast Shipping' },
    { icon: <ShieldCheck size={18} className="text-[#E11D48]" />, text: '100% Quality Verified' },
    {
      icon: <Package size={18} className="text-[#E11D48]" />,
      text: maxDiscount > 0 ? `Up to ${maxDiscount}% OFF` : 'Direct Studio Pricing',
    },
  ];

  return (
    <section className="py-14 bg-gradient-to-r from-[#170F28] via-[#2A153A] to-[#120F24] relative overflow-hidden border-y border-white/10">
      {/* Decorative glow */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-[#E11D48]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left: Text */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-[#E11D48]/20 border border-[#E11D48]/40 text-[#E11D48] text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-4">
              🛍️ Exclusive Designer Wear
            </div>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-display font-black text-white mb-3 leading-tight">
              Shop {activeProducts.length} Exclusive Kids' Outfits
            </h3>
            <p className="text-white/75 font-sans text-sm max-w-lg leading-relaxed">
              Discover KILLUS FASHION's complete kids catalog
              {minPrice !== null ? ` starting at just ₹${minPrice.toLocaleString('en-IN')}` : ''}. Direct shopping with fast dispatch &amp; reliable delivery!
            </p>
          </div>

          {/* Right: Highlights + CTA */}
          <div className="flex flex-col items-center lg:items-end gap-5 w-full lg:w-auto">
            {/* Trust highlights */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
              {highlights.map((item, i) => (
                <div key={i} className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2.5 backdrop-blur-sm">
                  {item.icon}
                  <span className="text-white/90 font-sans text-[11px] font-semibold">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Explore Catalog CTA */}
            <button
              onClick={() => setCurrentPage('products')}
              className="inline-flex items-center gap-3 bg-[#E11D48] hover:bg-[#BE123C] text-white font-display font-black px-9 py-4 rounded-full text-base transition-all duration-300 hover:-translate-y-1 shadow-lg w-full max-w-xs justify-center cursor-pointer"
            >
              <ShoppingBag size={20} />
              <span>Explore All 65+ Outfits</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export const LotusMallBanner = AmazonBanner;
