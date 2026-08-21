import React, { useMemo } from 'react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';
import { categories } from '../data/categories';
import { Product } from '../types';
import { Heart, Eye, ShoppingBag, SlidersHorizontal, Search, Star, RefreshCw } from 'lucide-react';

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
  } = useShop();

  const [sortBy, setSortBy] = React.useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [maxPrice, setMaxPrice] = React.useState<number>(50000);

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
          const matchesType = product.sareeType.toLowerCase().includes(q);
          if (!matchesName && !matchesFabric && !matchesColor && !matchesType) {
            return false;
          }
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
  }, [filterCategory, searchQuery, sortBy, maxPrice]);

  const resetFilters = () => {
    setFilterCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMaxPrice(50000);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-killus-black text-white py-16 mb-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src="/assets/sarees/hero_banner.jpg"
            alt="KILLUS Sarees"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-killus-gold text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
            KILLUS BOUTIQUE CATALOG
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif font-light mb-4">
            Our Saree Collection
          </h1>
          <div className="w-16 h-0.5 bg-killus-red mx-auto mb-4" />
          <p className="text-white/80 font-sans text-sm sm:text-base max-w-2xl mx-auto">
            Explore our curated collection of Banarasi, Kanjivaram, Organza, and Designer sarees handcrafted for every celebration and occasion.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Category Tabs Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-5 py-2 rounded-xs text-xs font-sans font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
              filterCategory === 'all'
                ? 'bg-killus-red text-white shadow-md'
                : 'bg-white text-killus-black hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All Sarees ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-5 py-2 rounded-xs text-xs font-sans font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                filterCategory === cat.id
                  ? 'bg-killus-red text-white shadow-md'
                  : 'bg-white text-killus-black hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-sm shadow-sm border border-gray-200 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by weave, fabric, or color..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xs text-xs font-sans text-killus-black placeholder-gray-400 focus:outline-none focus:border-killus-red transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Price Filter Slider */}
            <div className="flex items-center gap-2 text-xs font-sans">
              <span className="text-gray-500 font-semibold">Max Price:</span>
              <input
                type="range"
                min={10000}
                max={50000}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-killus-red cursor-pointer"
              />
              <span className="font-bold text-killus-black min-w-[70px]">
                ₹{maxPrice.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 text-xs font-sans">
              <SlidersHorizontal size={14} className="text-killus-red" />
              <span className="text-gray-500 font-semibold">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 rounded-xs py-2 px-3 text-xs font-sans font-bold text-killus-black focus:outline-none focus:border-killus-red"
              >
                <option value="featured">Featured Collection</option>
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            {(filterCategory !== 'all' || searchQuery || maxPrice < 50000) && (
              <button
                onClick={resetFilters}
                className="text-xs font-sans text-killus-red hover:underline font-bold flex items-center gap-1"
              >
                <RefreshCw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6 text-xs font-sans text-gray-500 font-semibold">
          <span>Showing {filteredProducts.length} premium saree creations</span>
          {filterCategory !== 'all' && (
            <span className="uppercase text-killus-red font-bold">
              Active Category: {filterCategory}
            </span>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white p-16 text-center rounded-sm border border-gray-200">
            <h3 className="font-serif text-2xl text-killus-black mb-2">No Sarees Found</h3>
            <p className="text-xs font-sans text-gray-500 mb-6">
              Try adjusting your search query, price filter, or selected category.
            </p>
            <button
              onClick={resetFilters}
              className="bg-killus-red text-white text-xs font-sans font-bold uppercase tracking-ultra py-3 px-6 rounded-xs"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map((product: Product) => {
              const isWishlisted = isInWishlist(product.id);
              return (
                <div
                  key={product.id}
                  className="group relative bg-white border border-gray-100 rounded-sm overflow-hidden flex flex-col justify-between hover:shadow-luxury transition-all duration-300"
                >
                  {/* Image & Badges */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center transform group-hover:scale-108 transition-transform duration-700 ease-out"
                    />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                      {product.isBridal && (
                        <span className="bg-killus-red text-white text-[8px] sm:text-[9px] font-sans uppercase tracking-widest font-bold py-0.5 px-2 rounded-xs">
                          Bridal
                        </span>
                      )}
                      {product.isNew && (
                        <span className="bg-killus-black text-white text-[8px] sm:text-[9px] font-sans uppercase tracking-widest font-bold py-0.5 px-2 rounded-xs">
                          New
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
                          ? 'bg-killus-red text-white shadow-md'
                          : 'bg-white/80 hover:bg-white text-gray-700 hover:text-killus-red'
                      }`}
                    >
                      <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>

                    {/* Hover Quick View Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="bg-white/90 hover:bg-white text-killus-black text-[10px] sm:text-xs font-sans uppercase font-bold py-1.5 px-2.5 rounded-xs flex items-center gap-1 shadow-sm"
                      >
                        <Eye size={12} />
                        <span>Quick View</span>
                      </button>
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-killus-red hover:bg-killus-red-dark text-white text-[10px] sm:text-xs font-sans uppercase font-bold py-1.5 px-2.5 rounded-xs flex items-center gap-1 shadow-sm"
                      >
                        <ShoppingBag size={12} />
                        <span>Bag</span>
                      </button>
                    </div>
                  </div>

                  {/* Product Meta Info */}
                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-sans uppercase text-gray-400 font-semibold mb-1">
                        <span>{product.sareeType}</span>
                        {product.rating && (
                          <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                            <Star size={11} fill="currentColor" />
                            <span>{product.rating}</span>
                          </div>
                        )}
                      </div>

                      <h3
                        onClick={() => setSelectedProduct(product)}
                        className="font-serif text-sm sm:text-base text-killus-black font-semibold line-clamp-1 group-hover:text-killus-red cursor-pointer transition-colors"
                      >
                        {product.name}
                      </h3>
                      <p className="text-gray-500 font-sans text-[11px] mt-0.5 line-clamp-1">
                        {product.fabric} &bull; {product.color}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-sans text-sm sm:text-base font-bold text-killus-black">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        {product.originalPrice && (
                          <span className="font-sans text-[11px] text-gray-400 line-through">
                            ₹{product.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-[11px] font-sans font-bold text-killus-red hover:underline uppercase tracking-wider"
                      >
                        Details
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
