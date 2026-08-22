import React, { useMemo, useState } from 'react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';
import { categories } from '../data/categories';
import { Product } from '../types';
import { Heart, Eye, ShoppingBag, SlidersHorizontal, Search, Star, RefreshCw, ExternalLink } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const {
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    openAmazonStore,
  } = useShop();

  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>('all');

  const ageGroups = ['all', '6M-3Y', '2-8Y', '3-10Y', '5-12Y'];

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Category match
        if (filterCategory !== 'all' && product.category !== filterCategory) {
          return false;
        }
        // Search query match
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(q);
          const matchesFabric = product.fabric.toLowerCase().includes(q);
          const matchesColor = product.color.toLowerCase().includes(q);
          const matchesType = product.productType.toLowerCase().includes(q);
          const matchesAge = product.ageGroup.toLowerCase().includes(q);
          if (!matchesName && !matchesFabric && !matchesColor && !matchesType && !matchesAge) {
            return false;
          }
        }
        // Age group filter
        if (selectedAgeGroup !== 'all') {
          if (selectedAgeGroup === '6M-3Y' && !product.ageGroup.includes('Month') && !product.ageGroup.includes('3 Years')) return false;
          if (selectedAgeGroup === '2-8Y' && !product.ageGroup.includes('2–8') && !product.ageGroup.includes('3–8')) return false;
          if (selectedAgeGroup === '3-10Y' && !product.ageGroup.includes('3–10') && !product.ageGroup.includes('3–9')) return false;
          if (selectedAgeGroup === '5-12Y' && !product.ageGroup.includes('5–12')) return false;
        }
        // Max Price match
        if (product.price > maxPrice) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [filterCategory, searchQuery, sortBy, maxPrice, selectedAgeGroup]);

  const resetFilters = () => {
    setFilterCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(1500);
    setSelectedAgeGroup('all');
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-14 sm:py-16 mb-10 relative overflow-hidden shadow-xl border-b border-amber-500/20">
        {/* Ambient Glowing Orbs */}
        <div className="absolute -top-10 right-1/4 w-96 h-96 bg-[#FF9900]/15 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-10 left-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 stars-bg opacity-30 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-killus-coral/20 border border-killus-coral/40 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full mb-3">
            ✨ EXPLORE OUR COLLECTION
          </span>
          <h1 className="text-3xl sm:text-5xl font-display font-black mb-3">
            Kids' Fashion Collection 🌈
          </h1>
          <div className="w-16 h-1 bg-killus-coral rounded-full mx-auto mb-4" />
          <p className="text-white/80 font-sans text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Discover cute, comfortable, and trendy styles for boys and girls aged 6 months to 12 years. Shop directly on Amazon India!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Category Tabs Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-3 mb-8 border-b border-gray-200">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
              filterCategory === 'all'
                ? 'bg-killus-coral text-white shadow-kids'
                : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All Outfits ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                filterCategory === cat.id
                  ? 'bg-killus-coral text-white shadow-kids'
                  : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-kids-card border border-gray-100 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={17} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by outfit name, fabric, color, age..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-xs font-sans text-killus-black placeholder-gray-400 focus:outline-none focus:border-killus-coral transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Price Filter Slider */}
            <div className="flex items-center gap-2 text-xs font-sans">
              <span className="text-gray-500 font-semibold">Max Price:</span>
              <input
                type="range"
                min={400}
                max={1500}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-killus-coral cursor-pointer"
              />
              <span className="font-bold font-display text-killus-black min-w-[60px]">
                ₹{maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 text-xs font-sans">
              <SlidersHorizontal size={14} className="text-killus-coral" />
              <span className="text-gray-500 font-semibold">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 rounded-full py-2 px-3 text-xs font-display font-bold text-killus-black focus:outline-none focus:border-killus-coral"
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {/* Age Filter Pills */}
            <div className="flex items-center gap-1.5 text-xs font-sans">
              <span className="text-gray-500 font-semibold">Age:</span>
              <div className="flex flex-wrap gap-1">
                {ageGroups.map((ag) => (
                  <button
                    key={ag}
                    onClick={() => setSelectedAgeGroup(ag)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold transition-all ${
                      selectedAgeGroup === ag
                        ? 'bg-killus-coral text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {ag === 'all' ? 'All' : ag}
                  </button>
                ))}
              </div>
            </div>

            {(filterCategory !== 'all' || searchQuery || maxPrice < 1500 || selectedAgeGroup !== 'all') && (
              <button
                onClick={resetFilters}
                className="text-xs font-display text-killus-coral hover:underline font-bold flex items-center gap-1"
              >
                <RefreshCw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6 text-xs font-sans text-gray-500 font-semibold">
          <span>Showing {filteredProducts.length} kids' styles</span>
          {filterCategory !== 'all' && (
            <span className="uppercase text-killus-coral font-bold font-display">
              Active Category: {filterCategory}
            </span>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white p-16 text-center rounded-2xl border border-gray-100 shadow-kids-card">
            <h3 className="font-display text-2xl font-black text-killus-black mb-2">No Outfits Found</h3>
            <p className="text-xs font-sans text-gray-500 mb-6">
              Try adjusting your search query, price filter, or selected category.
            </p>
            <button
              onClick={resetFilters}
              className="bg-killus-coral text-white text-xs font-display font-bold uppercase tracking-ultra py-3 px-6 rounded-full shadow-kids"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map((product: Product) => {
              const isWishlisted = isInWishlist(product.id);
              const discount = product.originalPrice
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <div
                  key={product.id}
                  className="group relative bg-white rounded-3xl overflow-hidden flex flex-col justify-between shadow-kids-card hover:shadow-kids-card-hover border border-gray-100 transition-all duration-300 hover:-translate-y-1.5"
                >
                  {/* Full-Bleed Product Image Box */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-50 flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-top transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                      {product.isBestSeller && (
                        <span className="badge-bestseller">
                          Best Seller 🔥
                        </span>
                      )}
                      {product.isNew && (
                        <span className="badge-new">
                          New In ✨
                        </span>
                      )}
                      {discount > 0 && !product.isBestSeller && !product.isNew && (
                        <span className="badge-sale">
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
                      className={`absolute top-2 right-2 p-1.5 sm:p-2 rounded-full backdrop-blur-md transition-all duration-300 z-10 ${
                        isWishlisted
                          ? 'bg-killus-coral text-white shadow-md'
                          : 'bg-white/80 hover:bg-white text-gray-700 hover:text-killus-coral'
                      }`}
                      aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>

                    {/* Hover Quick View Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="bg-white/90 hover:bg-white text-killus-black text-[10px] sm:text-xs font-display font-bold py-1.5 px-2.5 rounded-full flex items-center gap-1 shadow-sm"
                      >
                        <Eye size={12} />
                        <span>Quick View</span>
                      </button>
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-killus-coral hover:bg-killus-coral-dark text-white text-[10px] sm:text-xs font-display font-bold py-1.5 px-2.5 rounded-full flex items-center gap-1 shadow-sm"
                      >
                        <ShoppingBag size={12} />
                        <span>Add to Bag</span>
                      </button>
                    </div>
                  </div>

                  {/* Product Meta Info */}
                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-display uppercase text-gray-400 font-bold mb-1">
                        <span>{product.ageGroup}</span>
                        {product.rating && (
                          <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                            <Star size={11} fill="currentColor" />
                            <span>{product.rating}</span>
                          </div>
                        )}
                      </div>

                      <h3
                        onClick={() => setSelectedProduct(product)}
                        className="font-display text-xs sm:text-sm text-killus-black font-bold line-clamp-2 hover:text-killus-coral cursor-pointer transition-colors leading-snug"
                      >
                        {product.name}
                      </h3>
                      <p className="text-gray-400 font-sans text-[11px] mt-0.5 line-clamp-1">
                        {product.productType} • {product.fabric}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display text-sm sm:text-base font-black text-killus-black">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                          {product.originalPrice && (
                            <span className="font-sans text-[11px] text-gray-400 line-through">
                              ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        {discount > 0 && (
                          <span className="text-emerald-600 text-[10px] font-bold">{discount}% off</span>
                        )}
                      </div>

                      <button
                        onClick={() => openAmazonStore(product.amazonUrl)}
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-bold py-1.5 rounded-xl text-[11px] transition-all duration-300 shadow-sm"
                      >
                        <ExternalLink size={12} />
                        Buy on Amazon
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
