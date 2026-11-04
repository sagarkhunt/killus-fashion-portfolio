import React, { useMemo, useState } from 'react';
import { useShop } from '../context/ShopContext';
import { categories } from '../data/categories';
import {
  Heart,
  Eye,
  ShoppingBag,
  SlidersHorizontal,
  Search,
  Star,
  RefreshCw,
  FileSpreadsheet,
  Download,
  BarChart3,
} from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const {
    products,
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    isAdmin,
    setIsExcelManagerOpen,
    downloadCurrentExcel,
    downloadBlankTemplate,
    excelMetadata,
    setCurrentPage,
  } = useShop();

  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>('all');

  const ageGroups = ['all', '2-5Y', '5-8Y', '8-12Y'];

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
          if (selectedAgeGroup === '2-5Y' && !product.ageGroup.includes('2') && !product.ageGroup.includes('3') && !product.ageGroup.includes('4') && !product.ageGroup.includes('5')) return false;
          if (selectedAgeGroup === '5-8Y' && !product.ageGroup.includes('5') && !product.ageGroup.includes('6') && !product.ageGroup.includes('7') && !product.ageGroup.includes('8')) return false;
          if (selectedAgeGroup === '8-12Y' && !product.ageGroup.includes('8') && !product.ageGroup.includes('9') && !product.ageGroup.includes('10') && !product.ageGroup.includes('12')) return false;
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
  }, [products, filterCategory, searchQuery, sortBy, maxPrice, selectedAgeGroup]);

  const resetFilters = () => {
    setFilterCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(1500);
    setSelectedAgeGroup('all');
  };

  const displayCategories = categories.filter((c) => c.id !== 'all');

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-12 sm:py-16 mb-8 sm:mb-10 relative overflow-hidden shadow-xl border-b border-amber-500/20">
        {/* Ambient Glowing Orbs */}
        <div className="absolute -top-10 right-1/4 w-96 h-96 bg-[#FF9900]/15 rounded-full blur-3xl pointer-events-none animate-float" />
        <div className="absolute -bottom-10 left-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 stars-bg opacity-30 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <span className="inline-block bg-killus-coral/20 border border-killus-coral/40 text-killus-coral text-xs font-display font-bold uppercase tracking-ultra px-4 py-1.5 rounded-full">
              ✨ KILLUS FASHION OFFICIAL STORE
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-display font-black mb-3">
            KILLUS FASHION Collection 🛍️
          </h1>
          <div className="w-16 h-1 bg-killus-coral rounded-full mx-auto mb-4" />
          <p className="text-white/80 font-sans text-xs sm:text-base max-w-2xl mx-auto leading-relaxed">
            Discover cute, comfortable, and trendy styles for boys and girls aged 2 to 12 years. Genuine designer outfits with prices starting from ₹280!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Excel Management Toolbar (Reopened on ?admin=1) */}
        {isAdmin && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#120E24] border border-amber-500/40 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-950/40 shrink-0">
                <FileSpreadsheet size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-display font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                    Admin Active
                  </span>
                  <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Excel Import / Export Enabled
                  </span>
                </div>
                <h3 className="text-sm font-display font-bold text-white mt-0.5">
                  Catalog Source: <span className="text-emerald-300">{excelMetadata.filename || 'killus_fashion_products.xlsx'}</span> ({products.length} Products)
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
              <button
                onClick={() => setCurrentPage('analytics')}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-display font-bold shadow-md transition-all cursor-pointer border border-indigo-400/40 hover:scale-[1.02]"
                title="Open Visitor Analytics Dashboard"
              >
                <BarChart3 size={15} />
                <span>Visitor Analytics</span>
              </button>
              <button
                onClick={() => setIsExcelManagerOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-display font-bold shadow-md transition-all cursor-pointer border border-emerald-400/30 hover:scale-[1.02]"
              >
                <FileSpreadsheet size={15} />
                <span>Open Excel Manager</span>
              </button>
              <button
                onClick={() => downloadBlankTemplate()}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-display font-bold transition-all cursor-pointer"
                title="Download Blank Format Sheet (.xlsx) with pre-configured headers"
              >
                <Download size={14} className="text-emerald-400" />
                <span>Blank Format (.xlsx)</span>
              </button>
              <button
                onClick={() => downloadCurrentExcel()}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-display font-bold transition-all cursor-pointer"
              >
                <Download size={14} className="text-amber-400" />
                <span>Download .xlsx</span>
              </button>
            </div>
          </div>
        )}

        {/* Category Tabs Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-3 mb-8 border-b border-gray-200">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
              filterCategory === 'all'
                ? 'bg-[#E11D48] text-white shadow-kids'
                : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All Outfits ({products.length})
          </button>

          {displayCategories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                  filterCategory === cat.id
                    ? 'bg-[#E11D48] text-white shadow-kids'
                    : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by color, fabric, style..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#E11D48] text-sm text-killus-black placeholder-gray-400 font-sans"
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Age Filter */}
            <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
              <span className="text-xs font-display font-bold text-gray-500 uppercase">Age:</span>
              <select
                value={selectedAgeGroup}
                onChange={(e) => setSelectedAgeGroup(e.target.value)}
                className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer"
              >
                {ageGroups.map((age) => (
                  <option key={age} value={age}>
                    {age === 'all' ? 'All Ages' : age}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
              <span className="text-xs font-display font-bold text-gray-500 uppercase whitespace-nowrap">
                Max ₹{maxPrice}:
              </span>
              <input
                type="range"
                min={250}
                max={1500}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-20 sm:w-24 accent-[#E11D48] cursor-pointer"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
              <SlidersHorizontal size={14} className="text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {/* Reset Button */}
            <button
              onClick={resetFilters}
              className="p-2.5 text-gray-400 hover:text-killus-black hover:bg-gray-100 rounded-xl transition-colors"
              title="Reset all filters"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6 px-1">
          <p className="text-xs font-display uppercase tracking-wider text-gray-600 font-bold">
            Showing <span className="text-[#E11D48] font-black">{filteredProducts.length}</span> of {products.length} outfits
          </p>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm p-8 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🔍
            </div>
            <h3 className="font-display font-black text-xl text-killus-black mb-2">No outfits match your filters</h3>
            <p className="text-gray-500 font-sans text-sm mb-6">
              Try adjusting your search terms, price range, or age filter.
            </p>
            <button
              onClick={resetFilters}
              className="btn-primary text-xs font-display font-bold py-2.5 px-6 rounded-full inline-flex items-center gap-2"
            >
              <RefreshCw size={14} />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => {
              const isWishlisted = isInWishlist(product.id);
              const discount = product.originalPrice
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <div
                  key={product.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xs hover:shadow-kids-card transition-all duration-300 flex flex-col"
                >
                  {/* Image Container - Edge-to-edge fitted image */}
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square w-full bg-gray-50 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                      {product.isBestSeller && (
                        <span className="bg-emerald-600 text-white text-[9px] font-display font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                          Best Seller 🔥
                        </span>
                      )}
                      {product.isNew && (
                        <span className="bg-[#E11D48] text-white text-[9px] font-display font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                          New In ✨
                        </span>
                      )}
                      {discount > 0 && !product.isBestSeller && !product.isNew && (
                        <span className="bg-amber-500 text-white text-[9px] font-display font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                          {discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Wishlist Button */}
                    <button
                      onClick={() => toggleWishlist(product)}
                      className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-colors z-10 ${
                        isWishlisted
                          ? 'bg-[#E11D48] text-white'
                          : 'bg-white/80 hover:bg-white text-gray-700 hover:text-[#E11D48]'
                      }`}
                      aria-label="Toggle wishlist"
                    >
                      <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>

                    {/* Action Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="bg-white hover:bg-gray-100 text-killus-black text-[11px] font-display font-bold py-1.5 px-3 rounded-full flex items-center gap-1 shadow-sm"
                      >
                        <Eye size={12} />
                        <span>Quick View</span>
                      </button>
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-[#E11D48] hover:bg-[#BE123C] text-white text-[11px] font-display font-bold py-1.5 px-3 rounded-full flex items-center gap-1 shadow-sm"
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
                        className="font-display text-xs sm:text-sm text-killus-black font-bold line-clamp-2 hover:text-[#E11D48] cursor-pointer transition-colors leading-snug"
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
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black py-2 rounded-xl text-[11px] transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer"
                      >
                        <ShoppingBag size={13} />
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
    </div>
  );
};
