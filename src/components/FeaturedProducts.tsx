import React from 'react';
import { useShop } from '../context/ShopContext';
import { Product } from '../types';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';
import { getValidDiscountPct } from '../services/excelService';

export const FeaturedProducts: React.FC = () => {
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    setQuickViewProduct,
    setCurrentPage,
    isLiveSync,
    isLoadingProducts,
  } = useShop();

  const activeList = products
    .filter((p) => p.isActive !== false && p.availabilityStatus !== 'Inactive' && p.availabilityStatus !== 'Deleted')
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  const markedFeatured = activeList.filter((p) => p.isFeatured);
  const featuredList = (markedFeatured.length > 0 ? markedFeatured : activeList).slice(0, 8);

  return (
    <section className="py-16 sm:py-20 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-block bg-amber-100 border border-amber-300 text-amber-900 text-xs font-display font-black uppercase tracking-ultra px-3.5 py-1 rounded-full shadow-xs">
                ✨ TRENDING NOW
              </span>
              {isLiveSync && (
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 text-emerald-700 text-[11px] font-display font-black uppercase tracking-wider px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Catalog
                </span>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-black text-gray-900">
              Featured Products 🛍️
            </h2>
          </div>

          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <button
              onClick={() => setCurrentPage('products')}
              className="inline-flex items-center text-sm font-display font-black text-gray-900 hover:text-[#FF9900] transition-colors border-b-2 border-gray-900 hover:border-[#FF9900] pb-0.5"
            >
              View Full Collection →
            </button>
          </div>
        </div>

        {/* Product Grid - Adaptive responsive layout */}
        {isLoadingProducts && featuredList.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-3xl border border-gray-100 bg-gray-50 animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {featuredList.map((product: Product) => {
            const isWishlisted = isInWishlist(product.id);
            const discount = getValidDiscountPct(product.price, product.originalPrice) ?? 0;

            return (
              <div
                key={product.id}
                className="group relative bg-white rounded-3xl overflow-hidden flex flex-col shadow-kids-card hover:shadow-kids-card-hover border border-gray-100 transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Product Image Box - Edge-to-edge fit with zero empty padding */}
                <div
                  onClick={() => setSelectedProduct(product)}
                  className="relative aspect-square w-full overflow-hidden bg-gray-50 cursor-pointer"
                >
                  <img
                    src={resolveProductImage(product.image, product)}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => handleImgError(e, product)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                    {product.isBestSeller && (
                      <span className="bg-emerald-600 text-white text-[10px] font-display font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        Best Seller 🔥
                      </span>
                    )}
                    {product.isNew && (
                      <span className="bg-[#FF9900] text-white text-[10px] font-display font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        New In ✨
                      </span>
                    )}
                    {discount > 0 && !product.isBestSeller && !product.isNew && (
                      <span className="bg-amber-500 text-white text-[10px] font-display font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 z-10 shadow-sm ${
                      isWishlisted
                        ? 'bg-[#FF9900] text-white shadow-md'
                        : 'bg-white/90 hover:bg-white text-gray-700 hover:text-[#FF9900]'
                    }`}
                    aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  >
                    <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>

                  {/* Quick Action Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuickViewProduct(product);
                      }}
                      className="bg-white hover:bg-gray-100 text-gray-900 text-xs font-display font-black py-2 px-3.5 rounded-full flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Eye size={13} />
                      <span>Quick View</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="bg-[#FF9900] hover:bg-[#e68a00] text-white text-xs font-display font-black py-2 px-3.5 rounded-full flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <ShoppingBag size={13} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-5 flex-1 flex flex-col justify-between bg-white border-t border-gray-100">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      {product.ageGroup ? (
                        <span className="text-xs font-display uppercase tracking-wider text-gray-600 font-black">
                          {product.ageGroup}
                        </span>
                      ) : (
                        <span />
                      )}
                      {product.rating && (
                        <div className="flex items-center gap-1 text-amber-500 font-black text-xs">
                          <Star size={12} fill="currentColor" />
                          <span>{product.rating}</span>
                          {product.reviewsCount !== undefined && (
                            <span className="text-gray-400 font-semibold text-[10px]">({product.reviewsCount})</span>
                          )}
                        </div>
                      )}
                    </div>

                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-display text-sm sm:text-base text-gray-900 font-black line-clamp-2 hover:text-[#FF9900] cursor-pointer transition-colors mb-1 leading-snug"
                    >
                      {product.name}
                    </h3>
                    {(product.productType || product.fabric) && (
                      <p className="text-gray-500 font-sans text-xs line-clamp-1 font-medium">
                        {[product.productType, product.fabric].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>

                  {/* Price + Bag Button */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-lg font-black text-gray-900">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="font-sans text-xs text-gray-400 line-through font-normal">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      {discount > 0 && (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-xs font-black">
                          {discount}% off
                        </span>
                      )}
                    </div>

                    {/* Add to Bag CTA */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black py-2.5 rounded-2xl text-xs transition-all duration-300 hover:-translate-y-0.5 shadow-md hover:shadow-lg cursor-pointer"
                    >
                      <ShoppingBag size={14} />
                      Add to Bag
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
};
