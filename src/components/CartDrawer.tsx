import React from 'react';
import { useShop } from '../context/ShopContext';
import { X, Trash2, ShoppingBag, ArrowRight, MessageCircle } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    setCurrentPage,
    sendWhatsAppEnquiry,
  } = useShop();

  if (!isCartOpen) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-killus-ivory-dark">
          {/* Header */}
          <div className="p-6 bg-killus-black text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingBag size={22} className="text-killus-gold" />
              <h2 className="font-serif text-xl font-semibold tracking-tight">Your Shopping Bag</h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-white/70 hover:text-white p-1 transition-colors"
            >
              <X size={22} />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                <ShoppingBag size={48} className="text-gray-300 mb-4" />
                <p className="font-serif text-lg text-killus-black mb-2">Your Shopping Bag is Empty</p>
                <p className="text-xs font-sans max-w-xs mb-6 text-gray-400">
                  Explore our luxury saree collection to add timeless Banarasi, Kanjivaram, and designer sarees.
                </p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCurrentPage('products');
                  }}
                  className="bg-killus-red hover:bg-killus-red-dark text-white text-xs uppercase tracking-ultra font-bold py-3 px-6 rounded-sm shadow-md transition-all"
                >
                  Discover Sarees
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-4 p-3 border border-gray-100 rounded-sm bg-killus-ivory/50"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-24 object-cover rounded-xs border border-gray-200"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-serif text-sm font-semibold text-killus-black line-clamp-1">
                          {item.product.name}
                        </h3>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-gray-400 hover:text-killus-red transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <span className="text-[11px] font-sans text-gray-500 block">
                        {item.product.sareeType}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded-xs bg-white">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, -1)}
                          className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:text-killus-black"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-sans font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, 1)}
                          className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:text-killus-black"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-sans text-sm font-bold text-killus-black">
                        ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Checkout Controls */}
          {cart.length > 0 && (
            <div className="p-6 bg-killus-ivory border-t border-gray-200 space-y-4">
              <div className="space-y-2 text-sm font-sans">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping &amp; Fall/Edging</span>
                  <span className="text-emerald-600 font-bold uppercase text-xs">Complimentary</span>
                </div>
                <div className="flex justify-between text-base font-bold text-killus-black pt-2 border-t border-gray-200">
                  <span>Total Value</span>
                  <span className="text-killus-red">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Order via WhatsApp */}
              <button
                onClick={() => {
                  sendWhatsAppEnquiry();
                  setIsCartOpen(false);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs uppercase tracking-ultra font-bold py-4 rounded-sm flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle size={18} />
                <span>Place Order via WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setCurrentPage('contact');
                }}
                className="w-full bg-killus-black hover:bg-killus-black-light text-white font-sans text-xs uppercase tracking-ultra font-bold py-3 rounded-sm flex items-center justify-center gap-2 transition-all"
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
