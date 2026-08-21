import React from 'react';
import { useShop } from '../context/ShopContext';
import { products } from '../data/products';
import { Product } from '../types';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';

export const FeaturedProducts: React.FC = () => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    setCurrentPage,
  } = useShop();

  const featuredList = products.filter((p) => p.isFeatured).slice(0, 8);

  return (
    <section className="py-20 bg-white border-t border-killus-ivory-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-killus-red text-xs font-sans font-bold uppercase tracking-ultra block mb-2">
              EXCLUSIVE CREATIONS
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-killus-black font-normal tracking-tight">
              Featured Sarees
            </h2>
          </div>

          <button
            onClick={() => setCurrentPage('products')}
            className="mt-4 md:mt-0 inline-flex items-center text-xs font-sans font-bold uppercase tracking-ultra text-killus-black hover:text-killus-red transition-colors border-b-2 border-killus-black hover:border-killus-red pb-1 w-max"
          >
            View All Products &rarr;
          </button>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {featuredList.map((product: Product) => {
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
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                    {product.isBridal && (
                      <span className="bg-killus-red text-white text-[9px] font-sans uppercase tracking-widest font-bold py-1 px-2.5 rounded-xs shadow-sm">
                        Bridal
                      </span>
                    )}
                    {product.isNew && (
                      <span className="bg-killus-black text-white text-[9px] font-sans uppercase tracking-widest font-bold py-1 px-2.5 rounded-xs shadow-sm">
                        New Arrival
                      </span>
                    )}
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 z-10 ${
                      isWishlisted
                        ? 'bg-killus-red text-white shadow-md'
                        : 'bg-white/80 hover:bg-white text-gray-700 hover:text-killus-red'
                    }`}
                    title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  >
                    <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>

                  {/* Quick Action Overlay Bar */}
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="bg-white/90 hover:bg-white text-killus-black text-xs font-sans uppercase font-bold py-2 px-3 rounded-xs flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Eye size={14} />
                      <span>Quick View</span>
                    </button>
                    <button
                      onClick={() => addToCart(product)}
                      className="bg-killus-red hover:bg-killus-red-dark text-white text-xs font-sans uppercase font-bold py-2 px-3 rounded-xs flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <ShoppingBag size={14} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>

                {/* Product Meta Info */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-sans uppercase text-gray-400 font-semibold mb-1">
                      <span>{product.sareeType}</span>
                      {product.rating && (
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star size={12} fill="currentColor" />
                          <span>{product.rating}</span>
                        </div>
                      )}
                    </div>

                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-serif text-base sm:text-lg text-killus-black font-semibold line-clamp-1 group-hover:text-killus-red cursor-pointer transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-gray-500 font-sans text-xs mt-1 line-clamp-1">
                      {product.fabric} &bull; {product.color}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-sans text-base font-bold text-killus-black">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {product.originalPrice && (
                        <span className="font-sans text-xs text-gray-400 line-through">
                          ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="text-xs font-sans font-bold text-killus-red hover:underline uppercase tracking-wider"
                    >
                      Details &rarr;
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
