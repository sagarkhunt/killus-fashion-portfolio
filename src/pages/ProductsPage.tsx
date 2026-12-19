import React, { useMemo, useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';
import {
  deriveSubcategory,
  formatCategoryDisplayName,
  getValidDiscountPct,
  sortKidSizes,
} from '../services/excelService';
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
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';

const PAGE_SIZE_OPTIONS = [16, 32, 100] as const;

const IGNORE_COLOR_WORDS = new Set([
  '&',
  'and',
  'multi',
  'multi-color',
  'check',
  'checked',
  'floral',
  'print',
  'printed',
  'star',
  'space',
  'botanical',
  'swirl',
]);

export const ProductsPage: React.FC = () => {
  const {
    products,
    excelCategories,
    filterCategory,
    setFilterCategory,
    searchQuery,
    setSearchQuery,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    setQuickViewProduct,
    isAdmin,
    setIsExcelManagerOpen,
    downloadCurrentExcel,
    downloadBlankTemplate,
    excelMetadata,
    setCurrentPage,
    isLoadingProducts,
  } = useShop();

  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<string>('all');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string>('all');
  const [selectedColorFilter, setSelectedColorFilter] = useState<string>('all');
  const [currentPageNum, setCurrentPageNum] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(16);

  const ageGroups = ['all', '2-5Y', '5-8Y', '8-12Y'];

  // Reset subcategory when main category changes
  useEffect(() => {
    setSelectedSubcategory('all');
  }, [filterCategory]);

  // Active storefront items (Admins also see Inactive items with badge)
  const storefrontProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.availabilityStatus === 'Deleted') return false;
      if (!isAdmin && (p.isActive === false || p.availabilityStatus === 'Inactive')) return false;
      return true;
    });
  }, [products, isAdmin]);

  // Categories driven dynamically from Excel Sheet 3 + Sheet 1
  const dynamicCategories = useMemo(() => {
    const categoryNameMap = new Map<string, string>();
    excelCategories.forEach((c) => categoryNameMap.set(c.id, c.name));

    const counts = new Map<string, number>();
    storefrontProducts.forEach((p) => {
      const cat = p.category || 'uncategorized';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });

    return Array.from(counts.entries()).map(([id, count]) => ({
      id,
      name: categoryNameMap.get(id) || formatCategoryDisplayName(id),
      count,
    }));
  }, [excelCategories, storefrontProducts]);

  // Dynamic Subcategories scoped by active Category tab
  const availableSubcategories = useMemo(() => {
    const scoped =
      filterCategory === 'all'
        ? storefrontProducts
        : storefrontProducts.filter((p) => p.category === filterCategory);

    const subCounts = new Map<string, number>();
    scoped.forEach((p) => {
      const sub = deriveSubcategory(p);
      if (sub) subCounts.set(sub, (subCounts.get(sub) || 0) + 1);
    });
    return Array.from(subCounts.entries()).map(([name, count]) => ({ name, count }));
  }, [storefrontProducts, filterCategory]);

  // All Sizes dynamically extracted from Excel Sheet 1 + Sheet 2 & sorted in kids' order
  const availableSizes = useMemo(() => {
    const sizeCounts = new Map<string, number>();
    storefrontProducts.forEach((p) => {
      Array.from(new Set(p.sizes || [])).forEach((s) => {
        sizeCounts.set(s, (sizeCounts.get(s) || 0) + 1);
      });
    });
    const sorted = sortKidSizes(Array.from(sizeCounts.keys()));
    return sorted.map((size) => ({ size, count: sizeCounts.get(size) || 0 }));
  }, [storefrontProducts]);

  // All Colors dynamically extracted from Excel Sheet 1 (`Available Colors`)
  const { colorShades, exactColorways } = useMemo(() => {
    const shadeCounts = new Map<string, number>();
    const exactCounts = new Map<string, number>();

    storefrontProducts.forEach((p) => {
      const col = (p.color || '').trim();
      if (!col) return;
      exactCounts.set(col, (exactCounts.get(col) || 0) + 1);

      const tokens = col
        .split(/[&/,]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const addedForProduct = new Set<string>();
      tokens.forEach((phrase) => {
        const cleanLower = phrase.toLowerCase();
        if (!IGNORE_COLOR_WORDS.has(cleanLower) && !addedForProduct.has(cleanLower)) {
          addedForProduct.add(cleanLower);
          shadeCounts.set(phrase, (shadeCounts.get(phrase) || 0) + 1);
        }
        phrase.split(/\s+/).forEach((word) => {
          const wl = word.toLowerCase();
          if (word.length >= 3 && !IGNORE_COLOR_WORDS.has(wl) && !addedForProduct.has(wl)) {
            addedForProduct.add(wl);
            const cap = word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
            shadeCounts.set(cap, (shadeCounts.get(cap) || 0) + 1);
          }
        });
      });
    });

    const shades = Array.from(shadeCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    const exact = Array.from(exactCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name, count }));

    return { colorShades: shades, exactColorways: exact };
  }, [storefrontProducts]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return storefrontProducts
      .filter((product) => {
        if (filterCategory !== 'all' && product.category !== filterCategory) return false;

        if (selectedSubcategory !== 'all' && deriveSubcategory(product) !== selectedSubcategory) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const haystack = `${product.name} ${product.fabric} ${product.color} ${product.productType} ${product.subcategory || ''} ${product.ageGroup} ${product.id} ${product.skuId || ''}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        if (selectedAgeGroup !== 'all') {
          if (selectedAgeGroup === '2-5Y' && !/[2345]/.test(product.ageGroup)) return false;
          if (selectedAgeGroup === '5-8Y' && !/[5678]/.test(product.ageGroup)) return false;
          if (selectedAgeGroup === '8-12Y' && !/(8|9|10|11|12)/.test(product.ageGroup)) return false;
        }

        if (selectedSizeFilter !== 'all') {
          if (!(product.sizes || []).includes(selectedSizeFilter)) return false;
        }

        if (selectedColorFilter !== 'all') {
          if (selectedColorFilter.startsWith('exact:')) {
            const exact = selectedColorFilter.slice(6).toLowerCase();
            if ((product.color || '').toLowerCase() !== exact) return false;
          } else {
            const colText = `${product.color} ${product.name}`.toLowerCase();
            if (!colText.includes(selectedColorFilter.toLowerCase())) return false;
          }
        }

        if (product.price < minPrice || product.price > maxPrice) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
        }
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
      });
  }, [
    storefrontProducts,
    filterCategory,
    selectedSubcategory,
    searchQuery,
    sortBy,
    minPrice,
    maxPrice,
    selectedAgeGroup,
    selectedSizeFilter,
    selectedColorFilter,
  ]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPageNum(1);
  }, [
    filterCategory,
    selectedSubcategory,
    searchQuery,
    sortBy,
    minPrice,
    maxPrice,
    selectedAgeGroup,
    selectedSizeFilter,
    selectedColorFilter,
    itemsPerPage,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const paginatedProducts = useMemo(() => {
    const start = (currentPageNum - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPageNum, itemsPerPage]);

  const resetFilters = () => {
    setFilterCategory('all');
    setSelectedSubcategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setMinPrice(0);
    setMaxPrice(1500);
    setSelectedAgeGroup('all');
    setSelectedSizeFilter('all');
    setSelectedColorFilter('all');
    setCurrentPageNum(1);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-24 bg-killus-ivory">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#120E24] via-[#21143D] to-[#120E24] text-white py-12 sm:py-16 mb-8 sm:mb-10 relative overflow-hidden shadow-xl border-b border-amber-500/20">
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
            Discover {storefrontProducts.length}+ genuine designer outfits synced directly from{' '}
            <code className="text-amber-300 text-xs">{excelMetadata.filename || 'killus_fashion_products.xlsx'}</code>{' '}
            across {dynamicCategories.length} categories, {availableSizes.length} sizes, and {exactColorways.length} colorways.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Excel Management Toolbar (?admin=1) */}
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
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-display font-bold shadow-md transition-all cursor-pointer border border-indigo-400/40"
              >
                <BarChart3 size={15} />
                <span>Visitor Analytics</span>
              </button>
              <button
                onClick={() => setIsExcelManagerOpen(true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-display font-bold shadow-md transition-all cursor-pointer border border-emerald-400/30"
              >
                <FileSpreadsheet size={15} />
                <span>Open Excel Manager</span>
              </button>
              <button
                onClick={() => downloadBlankTemplate()}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-xs font-display font-bold transition-all cursor-pointer"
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

        {/* Dynamic Excel Category Tabs */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-3 mb-4 border-b border-gray-200">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
              filterCategory === 'all'
                ? 'bg-[#E11D48] text-white shadow-kids'
                : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All Outfits ({storefrontProducts.length})
          </button>

          {dynamicCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                filterCategory === cat.id
                  ? 'bg-[#E11D48] text-white shadow-kids'
                  : 'bg-white text-killus-black hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Dynamic Excel Subcategories Strip */}
        {availableSubcategories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
            <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold uppercase text-gray-500 whitespace-nowrap mr-1">
              <Layers size={13} className="text-[#E11D48]" />
              Styles:
            </span>
            <button
              onClick={() => setSelectedSubcategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-display font-bold whitespace-nowrap border transition-all ${
                selectedSubcategory === 'all'
                  ? 'bg-[#120E24] text-white border-[#120E24]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
              }`}
            >
              All Styles
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub.name}
                onClick={() => setSelectedSubcategory(sub.name)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-display font-bold whitespace-nowrap border transition-all ${
                  selectedSubcategory === sub.name
                    ? 'bg-[#120E24] text-white border-[#120E24]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
              >
                {sub.name} ({sub.count})
              </button>
            ))}
          </div>
        )}

        {/* Multi-Facet Filter Controls Bar (Search, Excel Sizes, Excel Colors, Age, Min-Max Price, Sort) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm mb-6 space-y-3">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name, color, size, fabric, style..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#E11D48] text-sm text-killus-black placeholder-gray-400 font-sans"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Excel Sheet 1+2 Sizes Filter */}
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
                <span className="text-[11px] font-display font-bold text-gray-500 uppercase">Size:</span>
                <select
                  value={selectedSizeFilter}
                  onChange={(e) => setSelectedSizeFilter(e.target.value)}
                  aria-label="Filter by size"
                  className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer"
                >
                  <option value="all">All Sizes ({availableSizes.length})</option>
                  {availableSizes.map((item) => (
                    <option key={item.size} value={item.size}>
                      {item.size} ({item.count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Excel Color Shades & Exact Sheet Colorways Filter */}
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200 max-w-[230px]">
                <span className="text-[11px] font-display font-bold text-gray-500 uppercase">Color:</span>
                <select
                  value={selectedColorFilter}
                  onChange={(e) => setSelectedColorFilter(e.target.value)}
                  aria-label="Filter by color"
                  className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer w-full truncate"
                >
                  <option value="all">All Colors ({exactColorways.length})</option>
                  <optgroup label="Color Shades (Sheet-Wide)">
                    {colorShades.map((c) => (
                      <option key={`shade-${c.name}`} value={c.name}>
                        {c.name} ({c.count})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Exact Excel Colorways">
                    {exactColorways.map((c) => (
                      <option key={`exact-${c.name}`} value={`exact:${c.name}`}>
                        {c.name} ({c.count})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Age Filter */}
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
                <span className="text-[11px] font-display font-bold text-gray-500 uppercase">Age:</span>
                <select
                  value={selectedAgeGroup}
                  onChange={(e) => setSelectedAgeGroup(e.target.value)}
                  aria-label="Filter by age"
                  className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer"
                >
                  {ageGroups.map((age) => (
                    <option key={age} value={age}>
                      {age === 'all' ? 'All Ages' : age}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range (Min - Max) */}
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200">
                <span className="text-[11px] font-display font-bold text-gray-500 uppercase">Price ₹:</span>
                <input
                  type="number"
                  min={0}
                  max={maxPrice}
                  step={50}
                  value={minPrice}
                  onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value) || 0))}
                  aria-label="Minimum price"
                  className="w-14 bg-white border border-gray-200 rounded-lg px-1.5 py-1 text-xs font-bold text-center text-killus-black"
                />
                <span className="text-xs text-gray-400">–</span>
                <input
                  type="number"
                  min={minPrice}
                  max={5000}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value) || 1500))}
                  aria-label="Maximum price"
                  className="w-16 bg-white border border-gray-200 rounded-lg px-1.5 py-1 text-xs font-bold text-center text-killus-black"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
                <SlidersHorizontal size={14} className="text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products"
                  className="bg-transparent text-xs font-display font-bold text-killus-black focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured & Order</option>
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              <button
                onClick={resetFilters}
                className="p-2.5 text-gray-400 hover:text-killus-black hover:bg-gray-100 rounded-xl transition-colors border border-gray-200"
                title="Reset all filters"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Results Counter & Page Size Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 px-1">
          <p className="text-xs font-display uppercase tracking-wider text-gray-600 font-bold">
            Showing <span className="text-[#E11D48] font-black">{paginatedProducts.length}</span> of{' '}
            <span className="font-black text-killus-black">{filteredProducts.length}</span> matching outfits
          </p>

          <div className="flex items-center gap-2 text-xs font-display font-bold text-gray-600">
            <span>Per page:</span>
            {PAGE_SIZE_OPTIONS.map((sz) => (
              <button
                key={sz}
                onClick={() => setItemsPerPage(sz)}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  itemsPerPage === sz
                    ? 'bg-[#E11D48] text-white border-[#E11D48]'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {sz >= 100 ? 'All' : sz}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {isLoadingProducts && products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm p-8 max-w-lg mx-auto">
            <RefreshCw size={32} className="animate-spin text-[#E11D48] mx-auto mb-4" />
            <h3 className="font-display font-black text-xl text-killus-black mb-2">
              Loading Catalog From Excel...
            </h3>
            <p className="text-gray-500 font-sans text-sm">
              Reading live prices, styles, colors, and sizes from killus_fashion_products.xlsx
            </p>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 shadow-sm p-8 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🔍
            </div>
            <h3 className="font-display font-black text-xl text-killus-black mb-2">No outfits match your filters</h3>
            <p className="text-gray-500 font-sans text-sm mb-6">
              Try adjusting your search terms, subcategory, color, size, or price range filter.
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
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {paginatedProducts.map((product) => {
                const isWishlisted = isInWishlist(product.id);
                const discount = getValidDiscountPct(product.price, product.originalPrice) ?? 0;
                const isInactive = product.isActive === false || product.availabilityStatus === 'Inactive';

                return (
                  <div
                    key={product.id}
                    className={`group bg-white rounded-2xl overflow-hidden border shadow-xs hover:shadow-kids-card transition-all duration-300 flex flex-col ${
                      isInactive ? 'border-amber-400 opacity-75' : 'border-gray-200'
                    }`}
                  >
                    <div
                      onClick={() => setSelectedProduct(product)}
                      className="relative aspect-square w-full bg-gray-50 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={resolveProductImage(product.image, product)}
                        alt={product.name}
                        onError={(e) => handleImgError(e, product)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />

                      <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                        {isInactive && (
                          <span className="bg-gray-800 text-amber-300 text-[9px] font-display font-black uppercase px-2 py-0.5 rounded-full">
                            Inactive
                          </span>
                        )}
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

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product);
                        }}
                        className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-colors z-10 ${
                          isWishlisted
                            ? 'bg-[#E11D48] text-white'
                            : 'bg-white/80 hover:bg-white text-gray-700 hover:text-[#E11D48]'
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
                      </button>

                      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickViewProduct(product);
                          }}
                          className="bg-white hover:bg-gray-100 text-killus-black text-[11px] font-display font-bold py-1.5 px-3 rounded-full flex items-center gap-1 shadow-sm"
                        >
                          <Eye size={12} />
                          <span>Quick View</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                          className="bg-[#E11D48] hover:bg-[#BE123C] text-white text-[11px] font-display font-bold py-1.5 px-3 rounded-full flex items-center gap-1 shadow-sm"
                        >
                          <ShoppingBag size={12} />
                          <span>Add to Bag</span>
                        </button>
                      </div>
                    </div>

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
                        {(product.color || (product.sizes && product.sizes.length > 0)) && (
                          <p className="text-gray-500 font-sans text-[11px] mt-0.5 line-clamp-1">
                            {[
                              product.color || null,
                              product.sizes && product.sizes.length > 0 ? `${product.sizes.length} Sizes` : null,
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-sm sm:text-base font-black text-killus-black">
                              ₹{product.price.toLocaleString('en-IN')}
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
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

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setCurrentPageNum((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 320, behavior: 'smooth' });
                  }}
                  disabled={currentPageNum === 1}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-display font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    onClick={() => {
                      setCurrentPageNum(pg);
                      window.scrollTo({ top: 320, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 rounded-xl text-xs font-display font-black border transition-all ${
                      pg === currentPageNum
                        ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {pg}
                  </button>
                ))}

                <button
                  onClick={() => {
                    setCurrentPageNum((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 320, behavior: 'smooth' });
                  }}
                  disabled={currentPageNum === totalPages}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-display font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
