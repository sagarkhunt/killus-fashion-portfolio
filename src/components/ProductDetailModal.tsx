import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';
import { X, Heart, ShoppingBag, MessageCircle, Star, ShieldCheck, Truck, RotateCcw, ExternalLink } from 'lucide-react';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    sendWhatsAppEnquiry,
    openAmazonStore,
  } = useShop();

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!selectedProduct) return null;

  const isWishlisted = isInWishlist(selectedProduct.id);
  const gallery = selectedProduct.gallery && selectedProduct.gallery.length > 0
    ? selectedProduct.gallery
    : [selectedProduct.image];

  const relatedProducts = products
    .filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    addToCart(selectedProduct, quantity);
    setSelectedProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      {/* Modal Card Container */}
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-8 border border-gray-100 max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={() => setSelectedProduct(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-killus-red text-white transition-colors"
          aria-label="Close details"
        >
          <X size={20} />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {/* Left Column: Gallery */}
            <div className="flex flex-col gap-4">
              <div className="relative aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                <img
                  src={gallery[activeImageIndex] || selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                {selectedProduct.isBestSeller && (
                  <span className="absolute top-3 left-3 badge-bestseller">
                    Best Seller 🔥
                  </span>
                )}
                {selectedProduct.isNew && (
                  <span className="absolute top-3 left-3 badge-new">
                    New Arrival ✨
                  </span>
                )}
              </div>

              {/* Thumbnails */}
              {gallery.length > 1 && (
                <div className="flex items-center gap-3">
                  {gallery.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-20 rounded-xs overflow-hidden border-2 transition-all ${
                        activeImageIndex === idx ? 'border-killus-red scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Product Meta & Purchase Options */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-display text-killus-coral font-bold uppercase tracking-ultra mb-2">
                  <span>{selectedProduct.productType}</span>
                  {selectedProduct.rating && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star size={14} fill="currentColor" />
                      <span>{selectedProduct.rating} ({selectedProduct.reviewsCount} reviews)</span>
                    </div>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-display font-black text-killus-black mb-3">
                  {selectedProduct.name}
                </h2>

                {/* Price Display */}
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-2xl sm:text-3xl font-sans font-bold text-killus-black">
                    ₹{selectedProduct.price.toLocaleString('en-IN')}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="text-sm font-sans text-gray-400 line-through">
                      ₹{selectedProduct.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="text-xs font-sans text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                    Inclusive of all taxes &amp; Free Shipping
                  </span>
                </div>

                <p className="text-gray-600 font-sans text-sm leading-relaxed mb-6">
                  {selectedProduct.description}
                </p>

                {/* Specifications Grid */}
                <div className="bg-killus-ivory p-4 rounded-xl border border-killus-ivory-dark grid grid-cols-2 gap-3 text-xs font-sans mb-6">
                  <div>
                    <span className="text-gray-400 block font-medium">Fabric:</span>
                    <span className="font-semibold text-killus-black">{selectedProduct.fabric}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-medium">Color:</span>
                    <span className="font-semibold text-killus-black">{selectedProduct.color}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-medium">Age Group:</span>
                    <span className="font-semibold text-killus-black">{selectedProduct.ageGroup}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-medium">Availability:</span>
                    <span className="font-semibold text-emerald-600">{selectedProduct.inStock ? 'In Stock ✅' : 'Out of Stock'}</span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-xs font-sans uppercase font-bold text-killus-black">Quantity:</span>
                  <div className="flex items-center border border-gray-300 rounded-sm">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-1.5 text-gray-600 hover:text-killus-black font-bold text-sm"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-bold font-sans">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-3 py-1.5 text-gray-600 hover:text-killus-black font-bold text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* CTA Action Buttons */}
                <div className="flex flex-col gap-3 mb-4">
                  {/* Row 1: Add to Bag + Wishlist */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 bg-gray-900 hover:bg-black text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 shadow-md transition-all whitespace-nowrap text-sm hover:-translate-y-0.5"
                    >
                      <ShoppingBag size={18} />
                      <span>Add to Bag</span>
                    </button>

                    <button
                      onClick={() => toggleWishlist(selectedProduct)}
                      className={`p-3.5 rounded-2xl border-2 transition-all flex items-center justify-center shadow-xs ${
                        isWishlisted
                          ? 'bg-[#FF9900] text-white border-[#FF9900] shadow-md'
                          : 'border-gray-200 text-gray-700 hover:text-[#FF9900] hover:border-[#FF9900] bg-white'
                      }`}
                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    >
                      <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {/* Row 2: WhatsApp with Photo */}
                  <button
                    onClick={() => sendWhatsAppEnquiry(selectedProduct)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-md hover:-translate-y-0.5 text-sm"
                    title="Enquire on WhatsApp with Product Photo"
                  >
                    <MessageCircle size={18} />
                    <span>Inquire on WhatsApp (with Photo)</span>
                  </button>
                </div>

                {/* Buy on Amazon */}
                <button
                  onClick={() => openAmazonStore(selectedProduct.amazonUrl)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#FF9900] hover:bg-[#e68a00] text-white font-display font-black py-3.5 rounded-2xl text-sm transition-all duration-300 mb-6 shadow-amazon hover:-translate-y-0.5"
                >
                  <ExternalLink size={16} />
                  Buy on Amazon India
                </button>

                {/* Trust Badges */}
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gray-100 text-[10px] font-sans text-gray-500 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck size={16} className="text-killus-coral" />
                    <span>Amazon Verified</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Truck size={16} className="text-killus-mint-dark" />
                    <span>Fast Delivery</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <RotateCcw size={16} className="text-killus-sky" />
                    <span>Easy Returns</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products Section */}
          {relatedProducts.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-100">
              <h3 className="font-display text-xl font-black text-killus-black mb-6">
                You May Also Like 🌟
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedProducts.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      setSelectedProduct(rel);
                      setQuantity(1);
                      setActiveImageIndex(0);
                    }}
                    className="flex items-center gap-3 p-2 border border-gray-100 rounded-xl hover:border-killus-coral cursor-pointer transition-colors"
                  >
                    <img src={rel.image} alt={rel.name} className="w-14 h-18 object-cover rounded-lg" />
                    <div>
                      <h4 className="font-display text-xs font-bold text-killus-black line-clamp-1">
                        {rel.name}
                      </h4>
                      <span className="font-sans text-xs font-bold text-killus-coral">
                        ₹{rel.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
