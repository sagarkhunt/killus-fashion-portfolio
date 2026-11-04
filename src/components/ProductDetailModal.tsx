import React, { useState, useEffect, useRef } from 'react';
import { useShop } from '../context/ShopContext';
import {
  X, Heart, ShoppingBag, MessageCircle, Star, ShieldCheck, Truck,
  CheckCircle2, ChevronRight, ChevronLeft, ChevronUp, ChevronDown,
  Package, MapPin, RefreshCcw, Tag, Ruler, Palette, Clock, Globe,
  User2, Maximize2
} from 'lucide-react';
import { getProductPoses, STRIPED_SET_VARIANTS } from '../data/productGalleries';

const TAB_LABELS = ['Description', 'Specifications', 'Key Features', 'Manufacturer'] as const;
type TabKey = typeof TAB_LABELS[number];

export const ProductDetailModal: React.FC = () => {
  const {
    products,
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    sendWhatsAppEnquiry,
    isAdmin,
  } = useShop();

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabKey>('Description');
  const [sizeError, setSizeError] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomCoords, setZoomCoords] = useState({ x: 50, y: 50 });

  const thumbnailsRailRef = useRef<HTMLDivElement>(null);

  // Reset when product changes
  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedSize('');
    setIsLightboxOpen(false);
    setIsHoverZooming(false);
  }, [selectedProduct?.id]);

  // Keyboard navigation (Escape to close, Left/Right arrows to flip poses)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedProduct) return;
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, selectedProduct]);

  if (!selectedProduct) return null;

  const isWishlisted = isInWishlist(selectedProduct.id);
  
  // Real photoshoot pose gallery
  const poses = getProductPoses(selectedProduct);
  const gallery = poses.length > 0
    ? poses
    : (selectedProduct.gallery && selectedProduct.gallery.length > 0
        ? selectedProduct.gallery
        : [selectedProduct.image]);

  // Color variants for Striped Co-Ord set or general matching sets
  const isStripedSet =
    selectedProduct.id.startsWith('lotus-36588') ||
    selectedProduct.id === 'lotus-3658799' ||
    selectedProduct.name.toLowerCase().includes('striped full sleeve');

  // Compute color variants dynamically for any product family
  let colorVariants = isStripedSet ? STRIPED_SET_VARIANTS : [];
  if (!isStripedSet) {
    const baseName = selectedProduct.name.split(' - ')[0].split(' | ')[0].trim().toLowerCase();
    if (baseName && baseName.length >= 8) {
      const siblings = products.filter((p) => {
        const otherBase = p.name.split(' - ')[0].split(' | ')[0].trim().toLowerCase();
        return otherBase === baseName;
      });

      if (siblings.length > 1) {
        colorVariants = siblings.map((p) => {
          let colorLabel = p.color;
          if (!colorLabel || colorLabel === 'Multi-color') {
            if (p.name.includes(' - ')) {
              colorLabel = p.name.split(' - ').pop()?.trim() || 'Color Option';
            } else {
              colorLabel = p.name.split('|')[0].trim();
            }
          }
          return {
            id: p.id,
            colorName: colorLabel,
            thumb: p.image,
          };
        });
      }
    }
  }

  const relatedProducts = products
    .filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)
    .slice(0, 4);

  const discountPct = selectedProduct.originalPrice
    ? Math.round(((selectedProduct.originalPrice - selectedProduct.price) / selectedProduct.originalPrice) * 100)
    : null;

  const handleAddToCart = () => {
    const hasSizes = selectedProduct.sizes && selectedProduct.sizes.length > 0;
    if (hasSizes && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2000);
      const sizeSection = document.getElementById('size-selector-section');
      if (sizeSection) sizeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    addToCart(selectedProduct, quantity, selectedSize);
    setSelectedProduct(null);
  };

  const handleClose = () => {
    setSelectedProduct(null);
    setQuantity(1);
    setActiveImageIndex(0);
    setSelectedSize('');
    setActiveTab('Description');
    setSizeError(false);
    setIsLightboxOpen(false);
  };

  const handleWhatsAppClick = () => {
    const hasSizes = selectedProduct.sizes && selectedProduct.sizes.length > 0;
    if (hasSizes && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2000);
      const sizeSection = document.getElementById('size-selector-section');
      if (sizeSection) sizeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    sendWhatsAppEnquiry(selectedProduct, undefined, selectedSize, quantity);
  };

  const handleRelatedClick = (rel: typeof selectedProduct) => {
    setSelectedProduct(rel);
    setQuantity(1);
    setActiveImageIndex(0);
    setSelectedSize('');
    setActiveTab('Description');
  };

  const handleVariantClick = (variantId: string) => {
    const match = products.find((p) => p.id === variantId);
    if (match) {
      setSelectedProduct(match);
      setActiveImageIndex(0);
      setSelectedSize('');
    }
  };

  const handleThumbnailClick = (idx: number) => {
    setActiveImageIndex(idx);
  };

  const handlePrevPose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
  };

  const handleNextPose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
  };

  // Scroll thumbnails up or down
  const scrollThumbnails = (direction: 'up' | 'down') => {
    if (!thumbnailsRailRef.current) return;
    const scrollAmount = direction === 'up' ? -180 : 180;
    thumbnailsRailRef.current.scrollBy({ top: scrollAmount, behavior: 'smooth' });
  };

  // Hover zoom lens coordinates
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomCoords({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  // Category label for breadcrumb
  const categoryLabel: Record<string, string> = {
    'boys-clothing': "Boys' Clothing",
    'girls-coord': "Girls' Co-Ord Sets",
    'girls-dresses': "Girls' Dresses",
    'baby-wear': "Baby Wear",
  };

  const shortName = selectedProduct.name.split('|')[0].trim();
  const currentImage = gallery[activeImageIndex] || selectedProduct.image;

  return (
    <>
      <div
        className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 md:p-6 animate-fade-in"
        onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      >
        <div className="relative w-full max-w-6xl xl:max-w-7xl 2xl:max-w-[1440px] bg-white rounded-3xl shadow-2xl overflow-hidden my-3 sm:my-5 border border-gray-100 animate-slide-up">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-3.5 right-3.5 z-30 p-2.5 rounded-full bg-gray-900/80 hover:bg-[#E11D48] text-white transition-all shadow-md hover:scale-105"
            aria-label="Close product details"
          >
            <X size={18} />
          </button>

          {/* ── Breadcrumb ── */}
          <div className="flex items-center gap-1.5 px-4 sm:px-6 lg:px-8 pt-4 pb-3 text-[11px] font-sans text-gray-400 border-b border-gray-100 flex-wrap">
            <button onClick={handleClose} className="hover:text-[#E11D48] transition-colors font-medium">Home</button>
            <ChevronRight size={11} />
            <button onClick={handleClose} className="hover:text-[#E11D48] transition-colors font-medium">Products</button>
            <ChevronRight size={11} />
            <span className="hover:text-[#E11D48] transition-colors font-medium cursor-default">
              {categoryLabel[selectedProduct.category] || selectedProduct.category}
            </span>
            <ChevronRight size={11} />
            <span className="text-gray-700 font-semibold line-clamp-1">{shortName.slice(0, 50)}</span>
          </div>

          {/* ── Main Content ── */}
          <div className="p-4 sm:p-6 lg:p-8 xl:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-start">

              {/* ── Left Column: Lotus iMall Style Image Gallery ── */}
              <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 lg:gap-5 items-start w-full">
                
                {/* Vertical Thumbnails (Desktop) / Horizontal Reel (Mobile) */}
                {gallery.length > 1 && (
                  <div className="relative flex-shrink-0 w-full sm:w-22 lg:w-24">
                    {/* Up arrow for long lists */}
                    <button
                      onClick={() => scrollThumbnails('up')}
                      className="hidden sm:flex w-full items-center justify-center py-1 text-gray-400 hover:text-gray-800 transition-colors"
                      title="Scroll poses up"
                      aria-label="Scroll thumbnails up"
                    >
                      <ChevronUp size={16} />
                    </button>

                    <div
                      ref={thumbnailsRailRef}
                      className="flex sm:flex-col flex-row gap-2.5 sm:max-h-[600px] lg:max-h-[660px] overflow-x-auto sm:overflow-y-auto no-scrollbar scroll-smooth py-1 sm:py-0 pr-1"
                    >
                      {gallery.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleThumbnailClick(idx)}
                          onMouseEnter={() => handleThumbnailClick(idx)}
                          className={`relative flex-shrink-0 w-16 sm:w-full aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all p-0.5 bg-[#fafafa] flex items-center justify-center group ${
                            activeImageIndex === idx
                              ? 'border-[#111827] shadow-md ring-2 ring-black/10 scale-[1.02]'
                              : 'border-gray-200 opacity-60 hover:opacity-100 hover:border-gray-400'
                          }`}
                          aria-label={`View pose ${idx + 1}`}
                        >
                          <img
                            src={img}
                            alt={`Pose ${idx + 1}`}
                            className="w-full h-full object-cover rounded-lg"
                            loading="lazy"
                          />
                          <span className="absolute bottom-1 right-1 text-[8px] font-sans font-bold bg-black/70 text-white px-1 py-0.2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            #{idx + 1}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Down arrow for long lists */}
                    <button
                      onClick={() => scrollThumbnails('down')}
                      className="hidden sm:flex w-full items-center justify-center py-1 text-gray-400 hover:text-gray-800 transition-colors"
                      title="Scroll poses down"
                      aria-label="Scroll thumbnails down"
                    >
                      <ChevronDown size={16} />
                    </button>
                  </div>
                )}

                {/* Main Preview Image */}
                <div
                  className="flex-1 relative aspect-[3/4] sm:min-h-[580px] lg:min-h-[660px] w-full bg-[#f8f9fa] rounded-2xl overflow-hidden border border-gray-200 flex items-center justify-center group select-none shadow-sm cursor-zoom-in p-2 sm:p-3"
                  onMouseEnter={() => setIsHoverZooming(true)}
                  onMouseLeave={() => setIsHoverZooming(false)}
                  onMouseMove={handleMouseMove}
                  onClick={() => setIsLightboxOpen(true)}
                >
                  {/* Normal Main Image - object-contain ensures 100% full view with NO CUTTING */}
                  <img
                    key={currentImage}
                    src={currentImage}
                    alt={selectedProduct.name}
                    className={`w-full h-full object-contain transition-transform duration-300 ${
                      isHoverZooming ? 'scale-110' : 'scale-100'
                    }`}
                    style={
                      isHoverZooming
                        ? {
                            transformOrigin: `${zoomCoords.x}% ${zoomCoords.y}%`,
                          }
                        : undefined
                    }
                  />

                  {/* Navigation Arrows */}
                  {gallery.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevPose}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110 active:scale-95 z-10 opacity-80 sm:opacity-0 group-hover:opacity-100"
                        aria-label="Previous pose"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        onClick={handleNextPose}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110 active:scale-95 z-10 opacity-80 sm:opacity-0 group-hover:opacity-100"
                        aria-label="Next pose"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}

                  {/* Pose Counter Badge */}
                  {gallery.length > 1 && (
                    <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-[10px] font-sans font-semibold px-2.5 py-1 rounded-full shadow-sm tracking-wide z-10 flex items-center gap-1.5">
                      <span>Pose {activeImageIndex + 1} of {gallery.length}</span>
                    </div>
                  )}

                  {/* Click to Zoom Hint Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLightboxOpen(true);
                    }}
                    className="absolute bottom-3 left-3 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-xl shadow-md backdrop-blur-sm opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all hover:scale-105 z-10 flex items-center gap-1 text-[11px] font-medium"
                    title="Click to view full screen HD zoom"
                  >
                    <Maximize2 size={13} />
                    <span className="hidden sm:inline">Zoom</span>
                  </button>

                  {/* Product Badges */}
                  {selectedProduct.isBestSeller && (
                    <span className="absolute top-3 left-3 bg-[#E11D48] text-white text-[10px] font-display font-black px-3 py-1 rounded-full shadow-sm z-10">
                      🔥 Best Seller
                    </span>
                  )}
                  {selectedProduct.isNew && !selectedProduct.isBestSeller && (
                    <span className="absolute top-3 left-3 bg-[#FF9900] text-white text-[10px] font-display font-black px-3 py-1 rounded-full shadow-sm z-10">
                      ✨ New Arrival
                    </span>
                  )}
                  {discountPct && (
                    <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-display font-black px-3 py-1 rounded-full shadow-sm z-10">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>
              </div>

              {/* ── Right Column: Product Information ── */}
              <div className="lg:col-span-5 flex flex-col">
                {/* Sold By & Style / SKU Badges (Style & SKU only shown in Admin mode) */}
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-[11px] font-sans text-gray-400">Sold by</span>
                  <span className="text-[11px] font-display font-black text-[#E11D48] uppercase tracking-wide">KILLUS FASHION</span>
                  <span className="text-gray-300">•</span>
                  <span className="text-[11px] font-sans text-gray-400">{selectedProduct.productType}</span>
                  {isAdmin && selectedProduct.styleCode && (
                    <>
                      <span className="text-gray-300">•</span>
                      <span className="text-[10px] font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200" title="Admin only">
                        Style: {selectedProduct.styleCode}
                      </span>
                    </>
                  )}
                  {isAdmin && selectedProduct.skuId && (
                    <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200" title="Admin only">
                      SKU: {selectedProduct.skuId}
                    </span>
                  )}
                </div>

                {/* Star Rating */}
                {selectedProduct.rating && (
                  <div className="flex items-center gap-2 mb-2.5">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i <= Math.round(selectedProduct.rating!) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-sans text-gray-500 font-medium">
                      {selectedProduct.rating} ({selectedProduct.reviewsCount || 130} reviews)
                    </span>
                  </div>
                )}

                {/* Product Title */}
                <h2 className="text-xl sm:text-2xl font-display font-black text-gray-900 leading-tight mb-3">
                  {selectedProduct.name}
                </h2>

                {/* Price Block */}
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 flex-wrap">
                  <span className="text-3xl font-sans font-black text-gray-900">
                    ₹{selectedProduct.price.toLocaleString('en-IN')}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="text-base font-sans text-gray-400 line-through">
                      ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {discountPct && (
                    <span className="text-sm font-sans font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      {discountPct}% OFF
                    </span>
                  )}
                  <span className="text-[11px] font-sans text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
                    Inclusive of all taxes & Free Shipping
                  </span>
                </div>

                {/* ── Color Variants Swatches (Lotus iMall Style) ── */}
                {colorVariants.length > 0 && (
                  <div className="mb-5 p-3.5 bg-gray-50/70 border border-gray-150 rounded-2xl">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-display font-black text-gray-800 uppercase tracking-wide flex items-center gap-1.5">
                        <Palette size={13} className="text-[#E11D48]" />
                        Color Variant: <span className="text-[#E11D48] font-bold">{selectedProduct.color}</span>
                      </span>
                      <span className="text-[11px] text-gray-400 font-sans">{colorVariants.length} Colors</span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {colorVariants.map((v) => {
                        const isCurrent = selectedProduct.id === v.id;
                        return (
                          <button
                            key={v.id}
                            onClick={() => handleVariantClick(v.id)}
                            className={`relative w-14 sm:w-16 aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all p-0.5 bg-white flex flex-col items-center group ${
                              isCurrent
                                ? 'border-[#E11D48] ring-2 ring-[#E11D48]/30 shadow-md scale-105'
                                : 'border-gray-200 opacity-75 hover:opacity-100 hover:border-gray-400 hover:scale-102'
                            }`}
                            title={`Switch to ${v.colorName}`}
                          >
                            <img
                              src={v.thumb}
                              alt={v.colorName}
                              className="w-full h-full object-cover rounded-lg"
                            />
                            {isCurrent && (
                              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#E11D48]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Size Selector ── */}
                {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                  <div id="size-selector-section" className={`mb-5 transition-all duration-300 ${sizeError ? 'ring-2 ring-[#E11D48] rounded-2xl p-3 -mx-3 bg-red-50/50' : ''}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-display font-black text-gray-800 uppercase tracking-wide">
                        Size: {selectedSize ? <span className="text-[#E11D48]">{selectedSize}</span> : <span className="text-gray-400 font-normal text-xs">(Select Size)</span>}
                      </span>
                      <button className="text-[11px] font-sans text-[#E11D48] hover:underline flex items-center gap-1 font-medium">
                        <Ruler size={11} /> Size Guide
                      </button>
                    </div>

                    {sizeError && (
                      <p className="text-xs text-[#E11D48] font-sans font-semibold mb-2 animate-pulse">
                        ⚠️ Please select a size before proceeding
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size === selectedSize ? '' : size)}
                          className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-black transition-all ${
                            selectedSize === size
                              ? 'border-[#E11D48] bg-[#E11D48] text-white shadow-sm scale-105'
                              : 'border-gray-200 text-gray-700 hover:border-[#E11D48] hover:text-[#E11D48] bg-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Quantity Controls ── */}
                <div className="flex items-center gap-4 mb-5">
                  <span className="text-xs font-display font-black text-gray-800 uppercase tracking-wide">Qty:</span>
                  <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden bg-white">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-4 py-2 text-gray-600 hover:text-[#E11D48] font-black text-base transition-colors hover:bg-gray-50"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 text-sm font-black font-sans text-gray-900 border-x-2 border-gray-200 min-w-[44px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-4 py-2 text-gray-600 hover:text-[#E11D48] font-black text-base transition-colors hover:bg-gray-50"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className={`text-xs font-sans font-semibold px-3 py-1.5 rounded-full ${
                    selectedProduct.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                  }`}>
                    {selectedProduct.inStock ? '✓ In Stock' : 'Out of Stock'}
                  </span>
                </div>

                {/* ── Action Buttons ── */}
                <div className="flex flex-col gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleAddToCart}
                      disabled={!selectedProduct.inStock}
                      className="flex-1 bg-[#FF9900] hover:bg-[#e68a00] disabled:bg-gray-300 text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg transition-all hover:-translate-y-0.5 text-sm"
                    >
                      <ShoppingBag size={17} />
                      <span>Add to Bag</span>
                    </button>
                    <button
                      onClick={() => toggleWishlist(selectedProduct)}
                      className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-center ${
                        isWishlisted
                          ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-md'
                          : 'border-gray-200 text-gray-600 hover:text-[#E11D48] hover:border-[#E11D48] bg-white'
                      }`}
                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      aria-label="Toggle wishlist"
                    >
                      <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <button
                    onClick={handleWhatsAppClick}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md hover:-translate-y-0.5 text-sm"
                    title="Inquire on WhatsApp with selected size and quantity"
                  >
                    <MessageCircle size={17} />
                    <span>Inquire on WhatsApp</span>
                  </button>
                </div>

                {/* ── Policy Strip ── */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-gray-500 border border-gray-150 rounded-xl p-3 bg-gray-50/70">
                  <div className="flex items-center gap-2">
                    <RefreshCcw size={13} className="text-[#E11D48] flex-shrink-0" />
                    <span>Easy Exchange Policy</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck size={13} className="text-emerald-600 flex-shrink-0" />
                    <span>Fast Pan-India Delivery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={13} className="text-blue-500 flex-shrink-0" />
                    <span>100% Quality Verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tag size={13} className="text-[#FF9900] flex-shrink-0" />
                    <span>Free Trade / No Hidden Fees</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Tabbed Detail Sections ── */}
            <div className="mt-8 sm:mt-10 border-t border-gray-150 pt-6 sm:pt-8">
              {/* Tab Navigation */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-gray-200 mb-6">
                {TAB_LABELS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 sm:px-5 py-3 text-xs font-display font-black uppercase tracking-wider whitespace-nowrap transition-all border-b-2 -mb-px ${
                      activeTab === tab
                        ? 'border-[#E11D48] text-[#E11D48]'
                        : 'border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab: Description */}
              {activeTab === 'Description' && (
                <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed font-sans space-y-4 animate-fade-in">
                  <h3 className="font-display font-black text-gray-900 text-lg">Product Description</h3>
                  <p className="text-sm leading-7">{selectedProduct.description}</p>
                  {selectedProduct.searchKeywords && selectedProduct.searchKeywords.length > 0 && (
                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-400 font-sans font-medium mb-2">Search Keywords:</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProduct.searchKeywords.map((kw, i) => (
                          <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-sans">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Specifications */}
              {activeTab === 'Specifications' && (
                <div className="animate-fade-in">
                  <h3 className="font-display font-black text-gray-900 text-lg mb-5">Specifications</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 border border-gray-200 rounded-xl overflow-hidden text-sm font-sans">
                    {[
                      { icon: <User2 size={13} />, label: 'Brand', value: selectedProduct.brand || 'KILLUS FASHION' },
                      ...(isAdmin ? [
                        { icon: <Tag size={13} />, label: 'Style Code', value: selectedProduct.styleCode || ('KF-STYLE-' + selectedProduct.id.replace('lotus-', '')) },
                        { icon: <Tag size={13} />, label: 'SKU ID', value: selectedProduct.skuId || ('KF-' + selectedProduct.id.replace('lotus-', '')) },
                      ] : []),
                      { icon: <Palette size={13} />, label: 'Color', value: selectedProduct.color },
                      { icon: <Package size={13} />, label: 'Fabric / Material', value: selectedProduct.fabric },
                      { icon: <Tag size={13} />, label: 'Occasion', value: selectedProduct.occasion },
                      { icon: <Clock size={13} />, label: 'Age Group', value: selectedProduct.ageGroup },
                      { icon: <Ruler size={13} />, label: 'Product Type', value: selectedProduct.productType },
                      { icon: <Globe size={13} />, label: 'Country of Origin', value: selectedProduct.countryOfOrigin || 'India' },
                      { icon: <RefreshCcw size={13} />, label: 'Care Instructions', value: selectedProduct.careInstructions || 'Machine wash cold. Do not bleach.' },
                      { icon: <ShieldCheck size={13} />, label: 'Seller', value: 'Killu\'s Fashion' },
                      { icon: <CheckCircle2 size={13} />, label: 'Availability', value: selectedProduct.inStock ? 'In Stock ✓' : 'Out of Stock' },
                    ].map((row, idx) => (
                      <div key={idx} className={`flex items-start gap-3 p-4 border-b border-gray-100 ${idx % 2 === 0 ? 'bg-gray-50/60' : 'bg-white'}`}>
                        <span className="text-[#E11D48] flex-shrink-0 mt-0.5">{row.icon}</span>
                        <div>
                          <span className="text-[10px] text-gray-400 font-medium block uppercase tracking-wider">{row.label}</span>
                          <span className="text-gray-800 font-semibold text-xs leading-snug">{row.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab: Key Features */}
              {activeTab === 'Key Features' && (
                <div className="animate-fade-in">
                  <h3 className="font-display font-black text-gray-900 text-lg mb-5">Key Features</h3>
                  {selectedProduct.keyFeatures && selectedProduct.keyFeatures.length > 0 ? (
                    <ul className="space-y-3">
                      {selectedProduct.keyFeatures.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                          <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm font-sans text-gray-800 leading-snug">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400 font-sans">Key features available upon request.</p>
                  )}
                </div>
              )}

              {/* Tab: Manufacturer */}
              {activeTab === 'Manufacturer' && (
                <div className="animate-fade-in">
                  <h3 className="font-display font-black text-gray-900 text-lg mb-5">Manufacturer Details</h3>
                  <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <Package size={16} className="text-[#E11D48] flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Brand / Manufacturer</p>
                        <p className="font-display font-black text-gray-900 text-sm mt-0.5">KILLUS FASHION</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin size={16} className="text-[#E11D48] flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Address</p>
                        <p className="text-sm font-sans text-gray-700 mt-0.5 leading-relaxed">
                          G-8, Times Trade Center, Opp Polaris Shopping Centre,<br />
                          Puna Canal Road, Surat, Gujarat 395010, India
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Globe size={16} className="text-[#E11D48] flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Country of Origin</p>
                        <p className="text-sm font-sans text-gray-700 mt-0.5 font-semibold">India 🇮🇳</p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-500 font-sans leading-relaxed">
                        All products by Killu's Fashion are manufactured with premium-grade materials, ethically produced in India. Each outfit undergoes rigorous quality checks to ensure comfort, skin-friendliness, and durability for children.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Related Products ── */}
            {relatedProducts.length > 0 && (
              <div className="mt-10 pt-8 border-t border-gray-150">
                <h3 className="font-display text-xl font-black text-gray-900 mb-5">
                  You May Also Like 🌟
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => handleRelatedClick(rel)}
                      className="group cursor-pointer border border-gray-200 rounded-xl overflow-hidden hover:border-[#E11D48] hover:shadow-md transition-all duration-200 bg-white"
                    >
                      <div className="aspect-[3/4] bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
                        <img
                          src={rel.image}
                          alt={rel.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-2.5 border-t border-gray-100">
                        <h4 className="font-display text-[11px] font-bold text-gray-800 line-clamp-2 leading-tight mb-1">
                          {rel.name.split('|')[0].trim()}
                        </h4>
                        <div className="flex items-center gap-1.5">
                          <span className="font-sans text-sm font-black text-[#E11D48]">
                            ₹{rel.price.toLocaleString('en-IN')}
                          </span>
                          {rel.originalPrice && (
                            <span className="text-[10px] text-gray-400 line-through">
                              ₹{rel.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Fullscreen Lightbox HD Zoom Modal ── */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/95 flex flex-col items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Lightbox Close */}
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/10 hover:bg-[#E11D48] text-white transition-colors"
            aria-label="Close zoom"
          >
            <X size={24} />
          </button>

          {/* Lightbox Pose Counter */}
          <div className="absolute top-4 left-4 z-10 bg-white/10 text-white text-xs font-mono px-3 py-1.5 rounded-full">
            Pose {activeImageIndex + 1} / {gallery.length}
          </div>

          {/* Main Zoomed Image */}
          <div
            className="relative max-w-4xl max-h-[80vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage}
              alt="High Definition View"
              className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl animate-fade-in"
            />

            {/* Lightbox Arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={handlePrevPose}
                  className="absolute left-[-20px] sm:left-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black transition-all flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={handleNextPose}
                  className="absolute right-[-20px] sm:right-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black transition-all flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
          </div>

          {/* Lightbox Bottom Thumbnail Bar */}
          {gallery.length > 1 && (
            <div
              className="mt-6 flex items-center gap-2 overflow-x-auto max-w-xl p-2 no-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-18 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-[#E11D48] scale-110 shadow-lg'
                      : 'border-white/20 opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};
