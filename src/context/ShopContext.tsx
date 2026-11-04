import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Page } from '../types';
import { products as fallbackProducts, LOTUS_BRAND_URL } from '../data/products';
import { fetchLotusProducts } from '../services/lotusService';
import {
  ExcelMetadata,
  loadStoredExcelProducts,
  saveExcelProductsToStorage,
  resetExcelProductsStorage,
  downloadProductsAsExcel,
  downloadBlankTemplateExcel,
} from '../services/excelService';
import { recordCustomerVisit, isAdminSession } from '../services/visitorService';

interface ShopContextType {
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  products: Product[];
  isLoadingProducts: boolean;
  isLiveSync: boolean;
  isExcelManaged: boolean;
  excelMetadata: ExcelMetadata;
  isExcelManagerOpen: boolean;
  setIsExcelManagerOpen: (open: boolean) => void;
  importExcelProducts: (newProducts: Product[], filename?: string) => void;
  resetToDefaultExcel: () => void;
  downloadCurrentExcel: (filename?: string, exportType?: 'all' | 'catalog' | 'variants') => Promise<void>;
  downloadBlankTemplate: (filename?: string) => Promise<void>;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  wishlist: Product[];
  addToCart: (product: Product, quantity?: number, selectedSize?: string) => void;
  removeFromCart: (productId: string, selectedSize?: string) => void;
  updateCartQuantity: (productId: string, delta: number, selectedSize?: string) => void;
  updateCartItemSize: (productId: string, newSize: string, oldSize?: string) => void;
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
  sendWhatsAppEnquiry: (product?: Product, customMessage?: string, selectedSize?: string, quantity?: number) => void;
  sendCartWhatsAppEnquiry: (items?: CartItem[]) => void;
  openLotusStore: (url?: string) => void;
  openAmazonStore: (url?: string) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

const getInitialPage = (): Page => {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('analytics')) return 'analytics';
  if (path.includes('product') || path.includes('brand') || path.includes('killus-fashion')) return 'products';
  if (path.includes('about')) return 'about';
  if (path.includes('contact')) return 'contact';
  const hash = window.location.hash.toLowerCase();
  if (hash.startsWith('#analytics')) return 'analytics';
  if (hash.startsWith('#products') || hash.startsWith('#product')) return 'products';
  if (hash.startsWith('#about')) return 'about';
  if (hash.startsWith('#contact')) return 'contact';
  return 'home';
};

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPageState] = useState<Page>(getInitialPage);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminSession());

  // Keep admin state synced with URL/session changes
  useEffect(() => {
    const handleUrlAdminCheck = () => {
      setIsAdmin(isAdminSession());
    };
    window.addEventListener('popstate', handleUrlAdminCheck);
    window.addEventListener('hashchange', handleUrlAdminCheck);
    window.addEventListener('killus-admin-changed', handleUrlAdminCheck);
    return () => {
      window.removeEventListener('popstate', handleUrlAdminCheck);
      window.removeEventListener('hashchange', handleUrlAdminCheck);
      window.removeEventListener('killus-admin-changed', handleUrlAdminCheck);
    };
  }, []);

  const setCurrentPage = (page: Page) => {
    setCurrentPageState(page);
    const basePath = page === 'home' ? '/' : page === 'products' ? '/Brands/killus-fashion' : `/${page}`;
    const adminParam = isAdminSession() ? '?admin=1' : '';
    const targetUrl = `${basePath}${adminParam}`;
    if (window.location.pathname + (isAdminSession() ? window.location.search : '') !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
  };

  // Sync on popstate (browser back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPageState(getInitialPage());
      setIsAdmin(isAdminSession());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Automatically record customer visit on load and route changes
  useEffect(() => {
    recordCustomerVisit(currentPage);
  }, [currentPage]);

  // Initialize products and Excel metadata from LocalStorage if user previously imported Excel
  const storedExcel = loadStoredExcelProducts();
  const [products, setProducts] = useState<Product[]>(() => {
    return storedExcel ? storedExcel.products : fallbackProducts;
  });

  const [excelMetadata, setExcelMetadata] = useState<ExcelMetadata>(() => {
    return (
      storedExcel?.meta || {
        isManaged: true,
        totalProducts: fallbackProducts.length,
        lastImportDate: new Date().toISOString(),
        filename: 'killus_fashion_products.xlsx',
        version: '1.0',
      }
    );
  });

  const [isExcelManagerOpen, setIsExcelManagerOpen] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [isLiveSync, setIsLiveSync] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('killus_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('killus_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedProduct, setSelectedProductState] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // SEO-aware product selection: update document title + URL hash while preserving ?admin=1 query param
  const setSelectedProduct = (product: Product | null) => {
    setSelectedProductState(product);
    const adminParam = isAdminSession() ? '?admin=1' : '';
    if (product) {
      document.title = product.seoTitle || `${product.name} | KILLUS FASHION`;
      window.history.replaceState(null, '', `${window.location.pathname}${adminParam}#product/${product.id}`);
    } else {
      document.title = "Killu's Fashion | Premium Kids Clothing Brand India";
      window.history.replaceState(null, '', `${window.location.pathname}${adminParam}`);
    }
  };

  /**
   * Imports validated Excel products and instantly synchronizes both listing and detail pages
   */
  const importExcelProducts = (newProducts: Product[], filename?: string) => {
    setProducts(newProducts);
    saveExcelProductsToStorage(newProducts, filename);
    const newMeta: ExcelMetadata = {
      isManaged: true,
      totalProducts: newProducts.length,
      lastImportDate: new Date().toISOString(),
      filename: filename || 'killus_fashion_products.xlsx',
      version: '1.0',
    };
    setExcelMetadata(newMeta);

    // Keep selectedProduct in sync if it's currently open
    setSelectedProductState((prev) => {
      if (!prev) return null;
      const updated = newProducts.find((p) => p.id === prev.id || p.lotusUrl === prev.lotusUrl);
      return updated || prev;
    });
  };

  /**
   * Resets Excel-managed catalog back to default baseline
   */
  const resetToDefaultExcel = () => {
    resetExcelProductsStorage();
    setProducts(fallbackProducts);
    const defaultMeta: ExcelMetadata = {
      isManaged: true,
      totalProducts: fallbackProducts.length,
      lastImportDate: new Date().toISOString(),
      filename: 'killus_fashion_products.xlsx',
      version: '1.0',
    };
    setExcelMetadata(defaultMeta);

    setSelectedProductState((prev) => {
      if (!prev) return null;
      const updated = fallbackProducts.find((p) => p.id === prev.id || p.lotusUrl === prev.lotusUrl);
      return updated || prev;
    });
  };

  /**
   * Downloads the active Excel catalog file (supports full all-in-one workbook or separate variants sheet)
   */
  const downloadCurrentExcel = async (
    filename?: string,
    exportType: 'all' | 'catalog' | 'variants' = 'all'
  ) => {
    await downloadProductsAsExcel(
      products,
      filename || (exportType === 'variants' ? 'killus_variants_color_size.xlsx' : excelMetadata.filename || 'killus_fashion_products.xlsx'),
      exportType
    );
  };

  /**
   * Downloads a Blank Format Excel Template with pre-formatted headers and sample rows
   */
  const downloadBlankTemplate = async (filename?: string) => {
    await downloadBlankTemplateExcel(filename);
  };

  const refreshProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const res = await fetchLotusProducts();
      if (res.products && res.products.length > 0) {
        setProducts(res.products);
        setIsLiveSync(true);
      }
    } catch (err) {
      console.warn('Sync notice, maintaining active catalog:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('killus_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('killus_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // ── Deep-link: open product modal from URL hash ────────────────────────────
  // Handles both: page load with #product/{id} AND back/forward navigation
  useEffect(() => {
    const openProductFromHash = () => {
      const hash = window.location.hash; // e.g. "#product/lotus-3618391"
      if (hash.startsWith('#product/')) {
        const productId = hash.replace('#product/', '');
        const found = products.find((p) => p.id === productId);
        if (found) {
          setSelectedProductState(found);
          document.title = found.seoTitle || `${found.name} | KILLUS FASHION`;
        }
      }
    };

    // Run on mount and whenever products array changes (in case products load after hash is read)
    openProductFromHash();

    // Also handle browser back/forward navigation
    window.addEventListener('hashchange', openProductFromHash);
    return () => window.removeEventListener('hashchange', openProductFromHash);
  }, [products]); // re-run when products are populated from live sync

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const addToCart = (product: Product, quantity = 1, selectedSize?: string) => {
    const size = selectedSize !== undefined ? selectedSize : (product.selectedSize || '');
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && (item.selectedSize || '') === (size || '')
      );
      if (existingIndex > -1) {
        return prevCart.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity, selectedSize: size || undefined }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, selectedSize?: string) => {
    setCart((prev) =>
      prev.filter((item) => {
        if (selectedSize !== undefined) {
          return !(item.product.id === productId && (item.selectedSize || '') === (selectedSize || ''));
        }
        return item.product.id !== productId;
      })
    );
  };

  const updateCartQuantity = (productId: string, delta: number, selectedSize?: string) => {
    setCart((prev) =>
      prev
        .map((item) => {
          const isMatch =
            selectedSize !== undefined
              ? item.product.id === productId && (item.selectedSize || '') === (selectedSize || '')
              : item.product.id === productId;
          if (isMatch) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const updateCartItemSize = (productId: string, newSize: string, oldSize?: string) => {
    setCart((prevCart) => {
      const currentItem = prevCart.find(
        (item) => item.product.id === productId && (item.selectedSize || '') === (oldSize || '')
      );
      if (!currentItem) return prevCart;

      const targetIndex = prevCart.findIndex(
        (item) => item.product.id === productId && (item.selectedSize || '') === newSize
      );

      if (targetIndex > -1 && targetIndex !== prevCart.indexOf(currentItem)) {
        // Merge with existing item having the newSize
        return prevCart
          .map((item, idx) => {
            if (idx === targetIndex) {
              return { ...item, quantity: item.quantity + currentItem.quantity };
            }
            if (item === currentItem) {
              return null;
            }
            return item;
          })
          .filter(Boolean) as CartItem[];
      }

      // Update size in place
      return prevCart.map((item) =>
        item === currentItem ? { ...item, selectedSize: newSize } : item
      );
    });
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((p) => p.id === productId);
  };

  const openLotusStore = (url?: string) => {
    const targetUrl = url || LOTUS_BRAND_URL;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  // Backward compatibility
  const openAmazonStore = (url?: string) => {
    openLotusStore(url);
  };

  // ── Multi-item Shopping Bag WhatsApp Enquiry ─────────────────────────────
  const sendCartWhatsAppEnquiry = (itemsToEnquire?: CartItem[]) => {
    const phoneNumber = '918000903192'; // Killu's Fashion WhatsApp
    const enquiryCart = itemsToEnquire || cart;

    if (!enquiryCart || enquiryCart.length === 0) {
      sendWhatsAppEnquiry();
      return;
    }

    const siteBase = window.location.origin + window.location.pathname.replace(/\/$/, '');
    const totalAmount = enquiryCart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const totalPieces = enquiryCart.reduce((sum, item) => sum + item.quantity, 0);

    const itemsText = enquiryCart
      .map((item, idx) => {
        const productName = item.product.name.split('|')[0].trim();
        const productPageUrl = `${siteBase}#product/${item.product.id}`;
        const productImageUrl = item.product.image;
        const mrp = item.product.originalPrice || item.product.price;
        const priceText = `₹${item.product.price.toLocaleString('en-IN')} (MRP: ₹${mrp.toLocaleString('en-IN')})`;
        const itemSubtotal = item.product.price * item.quantity;

        const hasSizes = item.product.sizes && item.product.sizes.length > 0;
        const sizeText = item.selectedSize
          ? `*${item.selectedSize}*`
          : hasSizes
          ? '_(Please assist with available size)_'
          : 'Standard Fit';

        return [
          `🛍️ *Item ${idx + 1}:*`,
          `*${productName}*`,
          `💰 Price: ${priceText}`,
          `📂 Category: ${item.product.productType || item.product.category}`,
          `🔗 Product Link: ${productPageUrl}`,
          `🖼️ Image: ${productImageUrl}`,
          `📏 Size: ${sizeText}`,
          `🔢 Quantity: *${item.quantity} ${item.quantity > 1 ? 'pcs' : 'pc'}* (Subtotal: ₹${itemSubtotal.toLocaleString('en-IN')})`,
        ].join('\n');
      })
      .join('\n\n───────────────────\n\n');

    const message = [
      `Hello Killu's Fashion! 👋`,
      ``,
      `I would like to place an order for the following items in my shopping bag:`,
      ``,
      itemsText,
      ``,
      `───────────────────`,
      `🧾 *ORDER SUMMARY:*`,
      `📦 Total Items: ${enquiryCart.length} design(s) (${totalPieces} pcs)`,
      `🚚 Express Shipping: FREE DELIVERY`,
      `💰 *Total Order Value: ₹${totalAmount.toLocaleString('en-IN')}*`,
      ``,
      `Could you please confirm availability and help me with placing this order?`,
    ].join('\n');

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const sendWhatsAppEnquiry = (product?: Product, customMessage?: string, selectedSize?: string, quantity?: number) => {
    const phoneNumber = '918000903192'; // Killu's Fashion WhatsApp
    let message = customMessage || '';

    if (product) {
      // ── Build our OWN project URLs (never Lotus platform URLs) ─────────────
      // Product page: hash-based deep link to our SPA product detail
      const siteBase = window.location.origin + window.location.pathname.replace(/\/$/, '');
      const productPageUrl = `${siteBase}#product/${product.id}`;

      // Product image: the actual image used in our project (publicly accessible CDN URL)
      const productImageUrl = product.image;

      // ── Product name: trimmed to first segment only (clean reading) ─────────
      const productName = product.name.split('|')[0].trim();

      // ── Size line: only shown if product has sizes ──────────────────────────
      const hasSizes = product.sizes && product.sizes.length > 0;
      const sizeLine = hasSizes
        ? `📏 Size: ${selectedSize ? `*${selectedSize}*` : '_(please select a size)_'}`
        : null;

      // ── Quantity: always shown, defaults to 1 ──────────────────────────────
      const qty = quantity && quantity >= 1 ? quantity : 1;
      const qtyLine = `🔢 Quantity: *${qty}*`;

      // ── Assemble final message matching exact required format ───────────────
      const lines = [
        `Hello Killu's Fashion! 👋`,
        ``,
        `I am interested in:`,
        `🛍️ *${productName}*`,
        `💰 Price: ₹${product.price.toLocaleString('en-IN')} (MRP: ₹${(product.originalPrice || product.price).toLocaleString('en-IN')})`,
        `📂 Category: ${product.productType}`,
        `🔗 Product Link: ${productPageUrl}`,
        `🖼️ Image: ${productImageUrl}`,
        ...(sizeLine ? [sizeLine] : []),
        qtyLine,
        ``,
        `Could you please help me with placing an order?`,
      ];

      message = lines.join('\n');
    } else if (!customMessage) {
      if (cart.length > 0) {
        sendCartWhatsAppEnquiry();
        return;
      }

      // General enquiry (no specific product & cart empty)
      message = [
        `Hello Killu's Fashion! 👋`,
        ``,
        `I would like to inquire about your kids' fashion collection.`,
        `Could you please help me with available products, sizes, and how to place an order?`,
        ``,
        `Thank you!`,
      ].join('\n');
    }

    // Properly URL-encode so emojis, spaces & special characters work correctly
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <ShopContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        products,
        isLoadingProducts,
        isLiveSync,
        isExcelManaged: true,
        excelMetadata,
        isExcelManagerOpen,
        setIsExcelManagerOpen,
        importExcelProducts,
        resetToDefaultExcel,
        downloadCurrentExcel,
        downloadBlankTemplate,
        refreshProducts,
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartItemSize,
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
        sendCartWhatsAppEnquiry,
        openLotusStore,
        openAmazonStore,
        isAdmin,
        setIsAdmin,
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
