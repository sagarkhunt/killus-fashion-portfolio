import React from 'react';
import { useShop } from '../context/ShopContext';
import { X, Trash2, ShoppingBag, ArrowRight, MessageCircle, AlertCircle } from 'lucide-react';
import { handleImgError, resolveProductImage } from '../utils/imageResolver';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    updateCartItemSize,
    setCurrentPage,
    setSelectedProduct,
    sendCartWhatsAppEnquiry,
  } = useShop();

  if (!isCartOpen) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const hasMissingSize = cart.some(
    (item) => item.product.sizes && item.product.sizes.length > 0 && !item.selectedSize
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-killus-ivory-dark">
          {/* Header */}
          <div className="p-6 bg-killus-black text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag size={22} className="text-killus-coral" />
              <div>
                <h2 className="font-display text-xl font-black tracking-tight">Your Shopping Bag 🛍️</h2>
                {cart.length > 0 && (
                  <p className="text-[11px] text-white/70 font-sans">
                    {cart.length} design{cart.length > 1 ? 's' : ''} ({totalItemsCount} pcs)
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-white/70 hover:text-white p-1 transition-colors"
            >
              <X size={22} />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                <ShoppingBag size={48} className="text-gray-300 mb-4" />
                <p className="font-display text-lg font-black text-killus-black mb-2">Your Bag is Empty!</p>
                <p className="text-xs font-sans max-w-xs mb-6 text-gray-400">
                  Explore our kids' clothing collection — co-ord sets, party dresses, tops and more. 🌈
                </p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCurrentPage('products');
                  }}
                  className="bg-killus-coral hover:bg-killus-coral-dark text-white text-xs uppercase tracking-ultra font-display font-bold py-3 px-6 rounded-full shadow-md transition-all"
                >
                  Discover Kids Clothing
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const itemKey = `${item.product.id}-${item.selectedSize || 'default'}`;
                const hasSizes = item.product.sizes && item.product.sizes.length > 0;
                const isSizeMissing = hasSizes && !item.selectedSize;

                return (
                  <div
                    key={itemKey}
                    className={`flex gap-3.5 p-3.5 border rounded-2xl transition-all ${
                      isSizeMissing
                        ? 'border-amber-300 bg-amber-50/40'
                        : 'border-gray-100 bg-killus-ivory/50'
                    }`}
                  >
                    {/* Product Image - Click to view details */}
                    <div
                      onClick={() => {
                        setSelectedProduct(item.product);
                        setIsCartOpen(false);
                      }}
                      className="w-20 h-20 rounded-xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center p-1 flex-shrink-0 cursor-pointer hover:border-amber-400 transition-colors shadow-2xs group"
                      title="Click to view product details"
                    >
                      <img
                        src={resolveProductImage(item.product.image, item.product)}
                        alt={item.product.name}
                        onError={(e) => handleImgError(e, item.product)}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        {/* Title & Delete */}
                        <div className="flex justify-between items-start gap-2">
                          <h3
                            onClick={() => {
                              setSelectedProduct(item.product);
                              setIsCartOpen(false);
                            }}
                            className="font-display text-sm font-bold text-killus-black line-clamp-1 hover:text-killus-coral cursor-pointer transition-colors"
                            title={item.product.name}
                          >
                            {item.product.name.split('|')[0].trim()}
                          </h3>
                          <button
                            onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                            className="text-gray-400 hover:text-rose-500 transition-colors p-1 flex-shrink-0"
                            title="Remove from bag"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        {/* Category & Age Group */}
                        <span className="text-[11px] font-sans text-gray-500 block">
                          {[item.product.productType || item.product.category, item.product.ageGroup]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>

                        {/* Size Selector / Badge */}
                        {hasSizes ? (
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-display font-black text-gray-600 uppercase tracking-wider">
                              Size:
                            </span>
                            <select
                              value={item.selectedSize || ''}
                              onChange={(e) =>
                                updateCartItemSize(item.product.id, e.target.value, item.selectedSize)
                              }
                              className={`text-xs font-display font-bold rounded-md px-2 py-0.5 border transition-all cursor-pointer ${
                                !item.selectedSize
                                  ? 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-300/40'
                                  : 'border-gray-300 bg-white text-gray-800 hover:border-gray-400'
                              }`}
                            >
                              <option value="">Select Size</option>
                              {item.product.sizes?.map((size) => (
                                <option key={size} value={size}>
                                  {size}
                                </option>
                              ))}
                            </select>
                            {!item.selectedSize && (
                              <span className="text-[10px] text-amber-600 font-bold font-sans">
                                *Required
                              </span>
                            )}
                          </div>
                        ) : item.selectedSize ? (
                          <span className="inline-block mt-1 text-[10px] font-display font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                            Size: {item.selectedSize}
                          </span>
                        ) : null}
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
                        <div className="flex items-center border border-gray-300 rounded-md bg-white overflow-hidden shadow-2xs">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, -1, item.selectedSize)}
                            className="px-2.5 py-0.5 text-xs font-bold text-gray-600 hover:text-black hover:bg-gray-100 transition-colors"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-sans font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, 1, item.selectedSize)}
                            className="px-2.5 py-0.5 text-xs font-bold text-gray-600 hover:text-black hover:bg-gray-100 transition-colors"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-sans text-sm font-black text-killus-black block">
                            ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-gray-400 font-sans block">
                              ₹{item.product.price.toLocaleString('en-IN')} each
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Checkout Controls */}
          {cart.length > 0 && (
            <div className="p-6 bg-killus-ivory border-t border-gray-200 space-y-4">
              <div className="space-y-2 text-sm font-sans">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({totalItemsCount} pcs)</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Express Shipping</span>
                  <span className="text-emerald-600 font-bold uppercase text-xs">Free Delivery</span>
                </div>
                <div className="flex justify-between text-base font-bold text-killus-black pt-2 border-t border-gray-200">
                  <span>Total Value</span>
                  <span className="text-killus-coral font-black">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {hasMissingSize && (
                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-center gap-2">
                  <AlertCircle size={14} className="text-amber-600 flex-shrink-0" />
                  <span>Tip: Select sizes for your items above to ensure quick order dispatch.</span>
                </div>
              )}

              {/* Order via WhatsApp */}
              <button
                onClick={() => {
                  sendCartWhatsAppEnquiry();
                  setIsCartOpen(false);
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold py-4 rounded-full flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <MessageCircle size={18} />
                <span>Enquire on WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setCurrentPage('contact');
                }}
                className="w-full bg-killus-black hover:bg-killus-black-light text-white font-display font-bold py-3 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Checkout Enquiry Form</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
