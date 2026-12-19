import React from 'react';
import { useShop } from '../context/ShopContext';
import { X, Heart, Trash2, ShoppingBag } from 'lucide-react';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setSelectedProduct,
    setCurrentPage,
  } = useShop();

  if (!isWishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsWishlistOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-killus-ivory-dark">
          {/* Header */}
          <div className="p-6 bg-killus-black text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Heart size={22} className="text-killus-coral" fill="currentColor" />
              <h2 className="font-display text-xl font-black tracking-tight">Your Wishlist ❤️</h2>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="text-white/70 hover:text-white p-1 transition-colors"
            >
              <X size={22} />
            </button>
          </div>

          {/* Wishlist Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {wishlist.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                <Heart size={48} className="text-gray-300 mb-4" />
                <p className="font-display text-lg font-black text-killus-black mb-2">Your Wishlist is Empty</p>
                <p className="text-xs font-sans max-w-xs mb-6 text-gray-400">
                  Save your favorite kids' outfits to review or order later. 🌈
                </p>
                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    setCurrentPage('products');
                  }}
                  className="bg-killus-coral hover:bg-killus-coral-dark text-white text-xs uppercase tracking-ultra font-display font-bold py-3 px-6 rounded-full shadow-md transition-all"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              wishlist.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 p-3 border border-gray-100 rounded-2xl bg-killus-ivory/50"
                >
                  <div
                    className="w-20 h-20 rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center p-1 flex-shrink-0 cursor-pointer"
                    onClick={() => {
                      setSelectedProduct(product);
                      setIsWishlistOpen(false);
                    }}
                  >
                    <img
                      src={resolveProductImage(product.image, product)}
                      alt={product.name}
                      onError={(e) => handleImgError(e, product)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3
                          onClick={() => {
                            setSelectedProduct(product);
                            setIsWishlistOpen(false);
                          }}
                          className="font-display text-sm font-bold text-killus-black line-clamp-1 hover:text-killus-coral cursor-pointer"
                        >
                          {product.name}
                        </h3>
                        <button
                          onClick={() => toggleWishlist(product)}
                          className="text-gray-400 hover:text-killus-coral transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <span className="text-[11px] font-sans text-gray-500 block">
                        {[product.productType || product.category, product.ageGroup].filter(Boolean).join(' · ')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="font-display text-sm font-black text-killus-black">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>

                      <button
                        onClick={() => {
                          addToCart(product);
                          setIsWishlistOpen(false);
                        }}
                        className="bg-killus-coral hover:bg-killus-coral-dark text-white text-[11px] font-display uppercase font-bold py-1.5 px-3 rounded-full flex items-center gap-1 shadow-sm"
                      >
                        <ShoppingBag size={12} />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
