import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Page } from '../types';

const AMAZON_STORE_URL = 'https://www.amazon.in/stores/KillusFashion/page/64F63DC1-7F27-424F-9AC2-8C5EDF226B84';

interface ShopContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  cart: CartItem[];
  wishlist: Product[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  filterCategory: string;
  setFilterCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sendWhatsAppEnquiry: (product?: Product, customMessage?: string) => void;
  openAmazonStore: (url?: string) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('killus_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('killus_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('killus_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('killus_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((p) => p.id === productId);
  };

  const openAmazonStore = (url?: string) => {
    window.open(url || AMAZON_STORE_URL, '_blank');
  };

  const sendWhatsAppEnquiry = (product?: Product, customMessage?: string) => {
    const phoneNumber = '918000903192'; // Killu's Fashion Official WhatsApp
    let message = '';

    if (customMessage) {
      message = customMessage;
    } else if (product) {
      // Build full image URL for WhatsApp image preview
      const fullImageUrl = window.location.origin + product.image;
      message = `🌟 *Killu's Fashion - Product Inquiry* 🛍️\n\n` +
        `👗 *Product:* ${product.name}\n` +
        `💰 *Price:* ₹${product.price.toLocaleString('en-IN')}${product.originalPrice ? ` (MRP: ₹${product.originalPrice.toLocaleString('en-IN')})` : ''}\n` +
        `👶 *Age Group:* ${product.ageGroup}\n` +
        `🎨 *Color:* ${product.color || 'As shown'}\n` +
        `🧵 *Fabric:* ${product.fabric || 'Cotton Blend'}\n\n` +
        `📸 *Product Photo:* ${fullImageUrl}\n` +
        `🛒 *Amazon Store Link:* ${product.amazonUrl}\n\n` +
        `💬 *Customer Message:* Hi Killu's Fashion, I would like to check availability and order this outfit for my child. Please assist! 🙏`;
    } else if (cart.length > 0) {
      const itemsList = cart
        .map(
          (item, idx) =>
            `${idx + 1}. ${item.product.name} (Qty: ${item.quantity}, Age: ${item.product.ageGroup}) - ₹${(
              item.product.price * item.quantity
            ).toLocaleString('en-IN')}\n📸 Image: ${window.location.origin + item.product.image}`
        )
        .join('\n\n');
      const grandTotal = cart.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
      message = `🌟 *Killu's Fashion - Shopping Bag Inquiry* 🛍️\n\n${itemsList}\n\n💵 *Total Value:* ₹${grandTotal.toLocaleString('en-IN')}\n\n💬 Please help me confirm sizing and order these outfits. 🙏`;
    } else {
      message = `Hello Killu's Fashion! 👋 I'd like to know more about your kids' clothing collection. Can you please share details about available styles, sizes, and how to order? 🙏`;
    }

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <ShopContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        selectedProduct,
        setSelectedProduct,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        filterCategory,
        setFilterCategory,
        searchQuery,
        setSearchQuery,
        sendWhatsAppEnquiry,
        openAmazonStore,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};
