import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { useShop } from '../context/ShopContext';
import {
  X,
  Heart,
  ShoppingBag,
  MessageCircle,
  Star,
  ShieldCheck,
  Truck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Package,
  MapPin,
  RefreshCcw,
  Tag,
  Ruler,
  Palette,
  Clock,
  Globe,
  User2,
  Maximize2,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import { getProductPoses, STRIPED_SET_VARIANTS } from '../data/productGalleries';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';
import {
  formatCategoryDisplayName,
  deriveSubcategory,
  getValidDiscountPct,
} from '../services/excelService';

const TAB_LABELS = ['Description', 'Specifications', 'Key Features', 'Manufacturer'] as const;
type TabKey = typeof TAB_LABELS[number];

interface ProductDetailViewProps {
  product: Product;
  onClose: () => void;
  isModal?: boolean;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onClose,
  isModal = false,
}) => {
  const {
    products,
    setSelectedProduct,
    setQuickViewProduct,
    setCurrentPage,
    setFilterCategory,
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
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomCoords, setZoomCoords] = useState({ x: 50, y: 50 });

  const thumbnailsRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedSize('');
    setQuantity(1);
    setSizeError(false);
    setShowSizeGuide(false);
    setIsLightboxOpen(false);
    setIsHoverZooming(false);
  }, [product.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isLightboxOpen) {
        setIsLightboxOpen(false);
      } else if (e.key === 'Escape' && isModal) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, isModal, onClose]);

  const isWishlisted = isInWishlist(product.id);
  const poses = getProductPoses(product);
  const gallery =
    poses.length > 0
      ? poses
      : product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];

  const activeCatalogProducts = products.filter(
    (p) => p.isActive !== false && p.availabilityStatus !== 'Inactive' && p.availabilityStatus !== 'Deleted'
  );

  // Color variants matching Striped Co-Ord, exact design base, or subcategory color family
  const isStripedSet =
    product.id.startsWith('lotus-36588') ||
    product.id === 'lotus-3658799' ||
    product.name.toLowerCase().includes('striped full sleeve');

  let colorVariants = isStripedSet ? STRIPED_SET_VARIANTS : [];
  if (!isStripedSet) {
    const baseName = product.name.split(' - ')[0].split(' | ')[0].trim().toLowerCase();
    const myParentSku = (product.skuId || '').trim().toLowerCase();
    const mySub = deriveSubcategory(product);
    let siblings =
      myParentSku && myParentSku.length >= 2
        ? activeCatalogProducts.filter((p) => (p.skuId || '').trim().toLowerCase() === myParentSku)
        : [];

    if (siblings.length <= 1 && baseName && baseName.length >= 8) {
      siblings = activeCatalogProducts.filter((p) => {
        const otherBase = p.name.split(' - ')[0].split(' | ')[0].trim().toLowerCase();
        return otherBase === baseName;
      });
    }

    if (siblings.length <= 1 && mySub) {
      const subSiblings = activeCatalogProducts.filter(
        (p) => p.category === product.category && deriveSubcategory(p) === mySub
      );
      if (subSiblings.length > 1 && subSiblings.length <= 12) {
        siblings = subSiblings;
      }
    }

    if (siblings.length > 1) {
      colorVariants = siblings.map((p) => ({
        id: p.id,
        colorName: p.color && p.color !== 'Multi-color' ? p.color : p.name.split('|')[0].trim(),
        thumb: resolveProductImage(p.image, p),
      }));
    }
  }

  const relatedProducts = activeCatalogProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const discountPct = getValidDiscountPct(product.price, product.originalPrice);

  const navigateToProduct = (target: Product) => {
    if (isModal) {
      setQuickViewProduct(target);
    } else {
      setSelectedProduct(target);
    }
  };

  const handleVariantClick = (variantId: string) => {
    const match = products.find((p) => p.id === variantId);
    if (match) navigateToProduct(match);
  };

  const handleAddToCart = () => {
    const hasSizes = product.sizes && product.sizes.length > 0;
    if (hasSizes && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2200);
      const el = document.getElementById('pdv-size-selector');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    addToCart(product, quantity, selectedSize);
    if (isModal) onClose();
  };

  const handleWhatsAppClick = () => {
    sendWhatsAppEnquiry(product, undefined, selectedSize || undefined, quantity);
  };

  const handlePrevPose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : gallery.length - 1));
  };

  const handleNextPose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev < gallery.length - 1 ? prev + 1 : 0));
  };

  const scrollThumbnails = (direction: 'up' | 'down') => {
    if (!thumbnailsRailRef.current) return;
    thumbnailsRailRef.current.scrollBy({ top: direction === 'up' ? -180 : 180, behavior: 'smooth' });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomCoords({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const shortName = product.name.split('|')[0].trim();
  const subcategoryLabel = deriveSubcategory(product);
  const currentImage = gallery[activeImageIndex] || product.image;
  const catLabel = formatCategoryDisplayName(product.category);

  return (
    <>
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-150">
        {/* Top Breadcrumb & Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 pt-4 pb-3.5 text-xs font-sans text-gray-500 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-1.5 flex-wrap">
            {!isModal && (
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1 text-gray-700 hover:text-[#E11D48] font-display font-bold mr-2 pr-2 border-r border-gray-200 transition-colors"
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            )}
            <button
              onClick={() => {
                if (isModal) onClose();
                setCurrentPage('home');
              }}
              className="hover:text-[#E11D48] transition-colors font-medium"
            >
              Home
            </button>
            <ChevronRight size={12} className="text-gray-400" />
            <button
              onClick={() => {
                if (isModal) onClose();
                setFilterCategory('all');
                setCurrentPage('products');
              }}
              className="hover:text-[#E11D48] transition-colors font-medium"
            >
              Collection
            </button>
            <ChevronRight size={12} className="text-gray-400" />
            <button
              onClick={() => {
                if (isModal) onClose();
                setFilterCategory(product.category);
                setCurrentPage('products');
              }}
              className="hover:text-[#E11D48] transition-colors font-medium"
            >
              {catLabel}
            </button>
            <ChevronRight size={12} className="text-gray-400 hidden sm:inline" />
            <span className="hidden sm:inline text-gray-400">{subcategoryLabel}</span>
            <ChevronRight size={12} className="text-gray-400" />
            <span className="text-gray-900 font-semibold line-clamp-1 max-w-[200px] sm:max-w-xs">{shortName}</span>
          </div>

          <div className="flex items-center gap-2">
            {isModal && (
              <button
                onClick={() => setSelectedProduct(product)}
                className="inline-flex items-center gap-1 text-[11px] font-display font-bold text-[#E11D48] hover:underline px-2 py-1"
              >
                <ExternalLink size={12} />
                <span>Open Full Product Page</span>
              </button>
            )}
            {isModal && (
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-gray-900/80 hover:bg-[#E11D48] text-white transition-all shadow-md"
                aria-label="Close product quick view"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Main Detail Content */}
        <div className="p-4 sm:p-6 lg:p-8 xl:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-start">
            {/* Left Column: Lotus iMall Style Gallery */}
            <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 lg:gap-5 items-start w-full">
              {gallery.length > 1 && (
                <div className="relative flex-shrink-0 w-full sm:w-20 lg:w-24">
                  <button
                    onClick={() => scrollThumbnails('up')}
                    className="hidden sm:flex w-full items-center justify-center py-1 text-gray-400 hover:text-gray-800 transition-colors"
                    aria-label="Scroll thumbnails up"
                  >
                    <ChevronUp size={16} />
                  </button>

                  <div
                    ref={thumbnailsRailRef}
                    className="flex sm:flex-col flex-row gap-2.5 sm:max-h-[560px] lg:max-h-[640px] overflow-x-auto sm:overflow-y-auto no-scrollbar scroll-smooth py-1 sm:py-0 pr-1"
                  >
                    {gallery.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        onMouseEnter={() => setActiveImageIndex(idx)}
                        className={`relative flex-shrink-0 w-16 sm:w-full aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all p-0.5 bg-[#fafafa] flex items-center justify-center group ${
                          activeImageIndex === idx
                            ? 'border-[#111827] shadow-md ring-2 ring-black/10 scale-[1.02]'
                            : 'border-gray-200 opacity-65 hover:opacity-100 hover:border-gray-400'
                        }`}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <img
                          src={img}
                          alt={`${shortName} view ${idx + 1}`}
                          onError={(e) => handleImgError(e, product)}
                          className="w-full h-full object-cover rounded-lg"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => scrollThumbnails('down')}
                    className="hidden sm:flex w-full items-center justify-center py-1 text-gray-400 hover:text-gray-800 transition-colors"
                    aria-label="Scroll thumbnails down"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>
              )}

              {/* Main Preview Image */}
              <div
                className="flex-1 relative aspect-[3/4] sm:min-h-[540px] lg:min-h-[620px] w-full bg-[#f8f9fa] rounded-2xl overflow-hidden border border-gray-200 flex items-center justify-center group select-none shadow-sm cursor-zoom-in p-2 sm:p-3"
                onMouseEnter={() => setIsHoverZooming(true)}
                onMouseLeave={() => setIsHoverZooming(false)}
                onMouseMove={handleMouseMove}
                onClick={() => setIsLightboxOpen(true)}
              >
                <img
                  key={currentImage}
                  src={currentImage}
                  alt={product.name}
                  onError={(e) => handleImgError(e, product)}
                  className={`w-full h-full object-contain transition-transform duration-300 ${
                    isHoverZooming ? 'scale-110' : 'scale-100'
                  }`}
                  style={isHoverZooming ? { transformOrigin: `${zoomCoords.x}% ${zoomCoords.y}%` } : undefined}
                />

                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevPose}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110 z-10 opacity-85 sm:opacity-0 group-hover:opacity-100"
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={handleNextPose}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-sm transition-all hover:scale-110 z-10 opacity-85 sm:opacity-0 group-hover:opacity-100"
                      aria-label="Next image"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                {gallery.length > 1 && (
                  <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-[10px] font-sans font-semibold px-2.5 py-1 rounded-full z-10">
                    Image {activeImageIndex + 1} of {gallery.length}
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsLightboxOpen(true);
                  }}
                  className="absolute bottom-3 left-3 bg-white/90 hover:bg-white text-gray-800 p-2 rounded-xl shadow-md backdrop-blur-sm opacity-85 sm:opacity-0 group-hover:opacity-100 transition-all z-10 flex items-center gap-1 text-[11px] font-medium"
                  title="Fullscreen HD Zoom"
                >
                  <Maximize2 size={13} />
                  <span className="hidden sm:inline">Zoom</span>
                </button>

                {product.isBestSeller && (
                  <span className="absolute top-3 left-3 bg-[#E11D48] text-white text-[10px] font-display font-black px-3 py-1 rounded-full shadow-sm z-10">
                    🔥 Best Seller
                  </span>
                )}
                {product.isNew && !product.isBestSeller && (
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

            {/* Right Column: Info & Purchase Actions */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {product.brand && (
                  <>
                    <span className="text-[11px] font-sans text-gray-400">Brand:</span>
                    <span className="text-[11px] font-display font-black text-[#E11D48] uppercase tracking-wide">
                      {product.brand}
                    </span>
                  </>
                )}
                {subcategoryLabel && (
                  <>
                    {product.brand && <span className="text-gray-300">•</span>}
                    <span className="text-[11px] font-sans text-gray-500 font-medium">{subcategoryLabel}</span>
                  </>
                )}
                {isAdmin && product.styleCode && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="text-[10px] font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      Style: {product.styleCode}
                    </span>
                  </>
                )}
                {isAdmin && product.skuId && (
                  <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    SKU: {product.skuId}
                  </span>
                )}
              </div>

              {product.rating && (
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i <= Math.round(product.rating!) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-sans text-gray-500 font-medium">
                    {product.rating}
                    {product.reviewsCount !== undefined ? ` (${product.reviewsCount} reviews)` : ''}
                  </span>
                </div>
              )}

              <h1 className="text-xl sm:text-2xl font-display font-black text-gray-900 leading-tight mb-3">
                {product.name}
              </h1>

              {/* Price & Discount */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 flex-wrap">
                <span className="text-3xl font-sans font-black text-gray-900">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base font-sans text-gray-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {discountPct && (
                  <span className="text-sm font-sans font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    {discountPct}% OFF
                  </span>
                )}
                <span className="text-[11px] font-sans text-gray-500 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
                  Inclusive of all taxes
                </span>
              </div>

              {/* Color Swatches */}
              {colorVariants.length > 0 && (
                <div className="mb-5 p-3.5 bg-gray-50/70 border border-gray-200 rounded-2xl">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-display font-black text-gray-800 uppercase tracking-wide flex items-center gap-1.5">
                      <Palette size={13} className="text-[#E11D48]" />
                      Color: <span className="text-[#E11D48] font-bold">{product.color}</span>
                    </span>
                    <span className="text-[11px] text-gray-400 font-sans">{colorVariants.length} Colors</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {colorVariants.map((v) => {
                      const isCurrent = product.id === v.id;
                      return (
                        <button
                          key={v.id}
                          onClick={() => handleVariantClick(v.id)}
                          className={`group flex flex-col items-center w-16 sm:w-[70px] rounded-xl border-2 transition-all p-1 bg-white ${
                            isCurrent
                              ? 'border-[#E11D48] ring-2 ring-[#E11D48]/30 shadow-md scale-[1.03]'
                              : 'border-gray-200 opacity-80 hover:opacity-100 hover:border-gray-400'
                          }`}
                          title={`Switch to ${v.colorName}`}
                        >
                          <div className="w-full aspect-square rounded-lg overflow-hidden bg-gray-50">
                            <img
                              src={resolveProductImage(v.thumb, { id: v.id, name: product.name, color: v.colorName })}
                              alt={v.colorName}
                              onError={(e) => handleImgError(e, product)}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span
                            className={`mt-1 text-[9px] font-display font-bold leading-tight text-center line-clamp-1 ${
                              isCurrent ? 'text-[#E11D48]' : 'text-gray-600'
                            }`}
                          >
                            {v.colorName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector & Guide */}
              {product.sizes && product.sizes.length > 0 && (
                <div
                  id="pdv-size-selector"
                  className={`mb-5 transition-all duration-300 ${sizeError ? 'ring-2 ring-[#E11D48] rounded-2xl p-3 -mx-3 bg-red-50/50' : ''}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-display font-black text-gray-800 uppercase tracking-wide">
                      Size:{' '}
                      {selectedSize ? (
                        <span className="text-[#E11D48]">{selectedSize}</span>
                      ) : (
                        <span className="text-gray-400 font-normal text-xs">(Select Size)</span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide(!showSizeGuide)}
                      className="text-[11px] font-sans text-[#E11D48] hover:underline flex items-center gap-1 font-semibold"
                    >
                      <Ruler size={12} /> {showSizeGuide ? 'Hide Size Guide' : 'Size Guide'}
                    </button>
                  </div>

                  {showSizeGuide && (
                    <div className="mb-3 p-3 bg-gray-50 rounded-xl border border-gray-200 text-[11px] font-sans">
                      <p className="font-bold text-gray-800 mb-1.5">Kids Standard Measurement Guide (Inches)</p>
                      <div className="grid grid-cols-3 gap-1 text-gray-600 font-medium">
                        <span className="font-bold text-gray-800">Age Size</span>
                        <span className="font-bold text-gray-800">Chest</span>
                        <span className="font-bold text-gray-800">Waist</span>
                        <span>1-2Y</span><span>20"</span><span>19"</span>
                        <span>2-3Y</span><span>21"</span><span>20"</span>
                        <span>3-4Y</span><span>22"</span><span>21"</span>
                        <span>5-6Y</span><span>24"</span><span>22"</span>
                        <span>7-8Y</span><span>26"</span><span>23.5"</span>
                      </div>
                    </div>
                  )}

                  {sizeError && (
                    <p className="text-xs text-[#E11D48] font-sans font-semibold mb-2">
                      Please select a size before adding to bag
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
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

              {/* Quantity & Availability */}
              <div className="flex items-center gap-4 mb-5 flex-wrap">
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
                <span
                  className={`text-xs font-sans font-semibold px-3 py-1.5 rounded-full ${
                    product.inStock && product.isActive !== false
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {product.availabilityStatus === 'Inactive'
                    ? 'Inactive (Admin Only)'
                    : product.inStock
                    ? 'In Stock'
                    : 'Out of Stock'}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    className="flex-1 bg-[#FF9900] hover:bg-[#e68a00] disabled:bg-gray-300 text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg transition-all hover:-translate-y-0.5 text-sm"
                  >
                    <ShoppingBag size={17} />
                    <span>Add to Bag</span>
                  </button>
                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-center ${
                      isWishlisted
                        ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-md'
                        : 'border-gray-200 text-gray-600 hover:text-[#E11D48] hover:border-[#E11D48] bg-white'
                    }`}
                    aria-label="Toggle wishlist"
                  >
                    <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <button
                  onClick={handleWhatsAppClick}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md hover:-translate-y-0.5 text-sm"
                >
                  <MessageCircle size={17} />
                  <span>Inquire on WhatsApp</span>
                </button>
              </div>

              {/* Policy Strip */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-sans text-gray-500 border border-gray-200 rounded-xl p-3 bg-gray-50/70">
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
                  <span>Authentic KILLUS Design</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabbed Details */}
          <div className="mt-8 sm:mt-10 border-t border-gray-200 pt-6 sm:pt-8">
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

            {activeTab === 'Description' && (
              <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed font-sans space-y-4">
                <h3 className="font-display font-black text-gray-900 text-lg">Product Description</h3>
                <p className="text-sm leading-7">
                  {product.description || 'No description provided in product sheet.'}
                </p>
              </div>
            )}

            {activeTab === 'Specifications' && (
              <div>
                <h3 className="font-display font-black text-gray-900 text-lg mb-5">Specifications</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 border border-gray-200 rounded-xl overflow-hidden text-sm font-sans">
                  {[
                    ...(product.brand ? [{ icon: <User2 size={13} />, label: 'Brand', value: product.brand }] : []),
                    ...(isAdmin
                      ? [
                          { icon: <Tag size={13} />, label: 'Style Code', value: product.styleCode || '' },
                          { icon: <Tag size={13} />, label: 'SKU ID', value: product.skuId || '' },
                          { icon: <Tag size={13} />, label: 'Display Order', value: String(product.displayOrder ?? '') },
                        ]
                      : []),
                    { icon: <Tag size={13} />, label: 'Category', value: catLabel },
                    ...(subcategoryLabel ? [{ icon: <Ruler size={13} />, label: 'Subcategory', value: subcategoryLabel }] : []),
                    ...(product.color ? [{ icon: <Palette size={13} />, label: 'Available Color', value: product.color }] : []),
                    ...(product.fabric ? [{ icon: <Package size={13} />, label: 'Fabric / Material', value: product.fabric }] : []),
                    ...(product.occasion ? [{ icon: <Tag size={13} />, label: 'Occasion', value: product.occasion }] : []),
                    ...(product.ageGroup ? [{ icon: <Clock size={13} />, label: 'Age Group', value: product.ageGroup }] : []),
                    ...(product.countryOfOrigin
                      ? [{ icon: <Globe size={13} />, label: 'Country of Origin', value: product.countryOfOrigin }]
                      : []),
                    ...(product.careInstructions
                      ? [{ icon: <RefreshCcw size={13} />, label: 'Care Instructions', value: product.careInstructions }]
                      : []),
                    {
                      icon: <CheckCircle2 size={13} />,
                      label: 'Availability Status',
                      value: product.availabilityStatus || (product.inStock ? 'Active (In Stock)' : 'Out of Stock'),
                    },
                  ]
                    .filter((row) => row.value && row.value.trim() !== '')
                    .map((row, idx) => (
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

            {activeTab === 'Key Features' && (
              <div>
                <h3 className="font-display font-black text-gray-900 text-lg mb-5">Key Features</h3>
                {product.keyFeatures && product.keyFeatures.length > 0 ? (
                  <ul className="space-y-3">
                    {product.keyFeatures.map((feature, idx) => (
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

            {activeTab === 'Manufacturer' && (
              <div>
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
                        G-8, Times Trade Center, Opp Polaris Shopping Centre, Puna Canal Road, Surat, Gujarat 395010, India
                      </p>
                    </div>
                  </div>
                  {product.countryOfOrigin && (
                    <div className="flex items-start gap-3">
                      <Globe size={16} className="text-[#E11D48] flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Country of Origin</p>
                        <p className="text-sm font-sans text-gray-700 mt-0.5 font-semibold">{product.countryOfOrigin}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-10 pt-8 border-t border-gray-200">
              <h3 className="font-display text-xl font-black text-gray-900 mb-5">You May Also Like</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {relatedProducts.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => navigateToProduct(rel)}
                    className="group cursor-pointer border border-gray-200 rounded-xl overflow-hidden hover:border-[#E11D48] hover:shadow-md transition-all duration-200 bg-white"
                  >
                    <div className="aspect-[3/4] bg-gray-50 flex items-center justify-center p-2 overflow-hidden">
                      <img
                        src={resolveProductImage(rel.image, rel)}
                        alt={rel.name}
                        onError={(e) => handleImgError(e, rel)}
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
                        {rel.originalPrice && rel.originalPrice > rel.price && (
                          <span className="text-[10px] text-gray-400 line-through">₹{rel.originalPrice}</span>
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

      {/* Fullscreen Lightbox HD Zoom */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/95 flex flex-col items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/10 hover:bg-[#E11D48] text-white transition-colors"
            aria-label="Close zoom"
          >
            <X size={24} />
          </button>
          <div className="absolute top-4 left-4 z-10 bg-white/10 text-white text-xs font-mono px-3 py-1.5 rounded-full">
            Image {activeImageIndex + 1} / {gallery.length}
          </div>
          <div className="relative max-w-4xl max-h-[80vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={currentImage}
              alt="High Definition View"
              onError={(e) => handleImgError(e, product)}
              className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl"
            />
            {gallery.length > 1 && (
              <>
                <button
                  onClick={handlePrevPose}
                  className="absolute left-2 sm:left-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black transition-all flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={28} />
                </button>
                <button
                  onClick={handleNextPose}
                  className="absolute right-2 sm:right-[-60px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-black transition-all flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight size={28} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
