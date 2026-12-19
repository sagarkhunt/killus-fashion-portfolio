import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Page } from '../types';
import {
  ExcelMetadata,
  ExcelMergeReport,
  ExcelCategoryInfo,
  deriveExcelCategories,
  loadStoredExcelProducts,
  loadCatalogWorkbookFromPublicExcel,
  mergeImportedProducts,
  saveExcelProductsToStorage,
  resetExcelProductsStorage,
  downloadProductsAsExcel,
  downloadBlankTemplateExcel,
  resolveInquiryIdentifiers,
} from '../services/excelService';
import { recordCustomerVisit, isAdminSession } from '../services/visitorService';
import { sanitizeProduct } from '../utils/imageResolver';

interface ShopContextType {
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  products: Product[];
  excelCategories: ExcelCategoryInfo[];
  isLoadingProducts: boolean;
  isLiveSync: boolean;
  isExcelManaged: boolean;
  excelMetadata: ExcelMetadata;
  isExcelManagerOpen: boolean;
  setIsExcelManagerOpen: (open: boolean) => void;
  importExcelProducts: (
    newProducts: Product[],
    filename?: string,
    syncMode?: 'merge' | 'replace',
    explicitCategories?: ExcelCategoryInfo[]
  ) => ExcelMergeReport;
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
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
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
  const hash = window.location.hash.toLowerCase();
  if (path.includes('analytics') || hash.startsWith('#analytics')) return 'analytics';
  if (path.startsWith('/product/') || hash.startsWith('#product/')) return 'product-detail';
  if (path.includes('product') || path.includes('brand') || path.includes('killus-fashion') || hash.startsWith('#products')) {
    return 'products';
  }
  if (path.includes('about') || hash.startsWith('#about')) return 'about';
  if (path.includes('contact') || hash.startsWith('#contact')) return 'contact';
  return 'home';
};

function extractProductIdFromUrl(): string | null {
  const path = window.location.pathname;
  if (path.toLowerCase().startsWith('/product/')) {
    return decodeURIComponent(path.slice('/product/'.length)).replace(/\/$/, '') || null;
  }
  const hash = window.location.hash;
  if (hash.toLowerCase().startsWith('#product/')) {
    return decodeURIComponent(hash.slice('#product/'.length)).replace(/\/$/, '') || null;
  }
  return null;
}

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
    if (page !== 'product-detail') {
      setSelectedProductState(null);
      document.title = "Killu's Fashion | Premium Kids Clothing Brand India";
    }
    const basePath =
      page === 'home'
        ? '/'
        : page === 'products'
        ? '/Brands/killus-fashion'
        : page === 'product-detail' && selectedProduct
        ? `/product/${selectedProduct.id}`
        : `/${page}`;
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

  // Initialize products directly from live `/data/killus_fashion_products.xlsx` (zero JSON fallback),
  // unless user explicitly uploaded a custom workbook in Admin during this browser session.
  const storedExcel = loadStoredExcelProducts();
  const initialProducts = storedExcel ? storedExcel.products : [];
  const [products, setProducts] = useState<Product[]>(() => initialProducts);
  const [excelCategories, setExcelCategories] = useState<ExcelCategoryInfo[]>(() =>
    deriveExcelCategories(initialProducts)
  );

  const [excelMetadata, setExcelMetadata] = useState<ExcelMetadata>(() => {
    return (
      storedExcel?.meta || {
        isManaged: true,
        isCustomUpload: false,
        totalProducts: 0,
        lastImportDate: null,
        filename: 'killus_fashion_products.xlsx',
        version: '3.0',
      }
    );
  });

  const [isExcelManagerOpen, setIsExcelManagerOpen] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(() => !storedExcel);
  const [isLiveSync, setIsLiveSync] = useState<boolean>(false);

  // Automatically read live `/data/killus_fashion_products.xlsx` (all 4 sheets) unless user explicitly uploaded a custom sheet
  useEffect(() => {
    if (storedExcel?.meta?.isCustomUpload) {
      setIsLoadingProducts(false);
      return;
    }
    let cancelled = false;
    setIsLoadingProducts(true);
    loadCatalogWorkbookFromPublicExcel()
      .then((workbookData) => {
        if (cancelled || !workbookData || workbookData.products.length === 0) return;
        const freshById = new Map(workbookData.products.map((p) => [p.id, p]));
        setProducts(workbookData.products);
        setExcelCategories(workbookData.categories);
        setCart((prev) => prev.map((it) => ({ ...it, product: freshById.get(it.product.id) || it.product })));
        setWishlist((prev) => prev.map((p) => freshById.get(p.id) || p));
        setIsLiveSync(true);
        setExcelMetadata({
          isManaged: true,
          isCustomUpload: false,
          totalProducts: workbookData.products.length,
          lastImportDate: new Date().toISOString(),
          filename: 'killus_fashion_products.xlsx',
          version: '3.0',
        });
      })
      .finally(() => {
        if (!cancelled) setIsLoadingProducts(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('killus_cart');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed.map((item: CartItem) => ({ ...item, product: sanitizeProduct(item.product) }))
        : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('killus_wishlist');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.map((p: Product) => sanitizeProduct(p)) : [];
    } catch {
      return [];
    }
  });
  const [selectedProduct, setSelectedProductState] = useState<Product | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // SEO-aware product navigation: opens dedicated Product Details page cleanly
  const setSelectedProduct = (product: Product | null) => {
    setQuickViewProduct(null);
    setSelectedProductState(product);
    const adminParam = isAdminSession() ? '?admin=1' : '';
    if (product) {
      setCurrentPageState('product-detail');
      document.title = product.seoTitle || `${product.name.split('|')[0].trim()} | KILLUS FASHION`;
      const targetUrl = `/product/${encodeURIComponent(product.id)}${adminParam}`;
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentPageState('products');
      document.title = "Killu's Fashion | Premium Kids Clothing Brand India";
      const targetUrl = `/Brands/killus-fashion${adminParam}`;
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
    }
  };

  /**
   * Smart Excel merge/upsert: matches existing records by ID or SKU, updates matched rows,
   * inserts new products, and safely handles Inactive/Deleted records.
   */
  const importExcelProducts = (
    newProducts: Product[],
    filename?: string,
    syncMode: 'merge' | 'replace' = 'merge',
    explicitCategories?: ExcelCategoryInfo[]
  ): ExcelMergeReport => {
    const report = mergeImportedProducts(products, newProducts, syncMode);
    setProducts(report.mergedProducts);
    setExcelCategories(deriveExcelCategories(report.mergedProducts, explicitCategories));
    saveExcelProductsToStorage(report.mergedProducts, filename);
    const newMeta: ExcelMetadata = {
      isManaged: true,
      isCustomUpload: true,
      totalProducts: report.mergedProducts.length,
      lastImportDate: new Date().toISOString(),
      filename: filename || 'killus_fashion_products.xlsx',
      version: '3.0',
    };
    setExcelMetadata(newMeta);

    setSelectedProductState((prev) => {
      if (!prev) return null;
      const updated = report.mergedProducts.find(
        (p) => p.id === prev.id || (p.skuId && p.skuId === prev.skuId) || p.lotusUrl === prev.lotusUrl
      );
      return updated || null;
    });

    return report;
  };

  /**
   * Resets Excel-managed catalog back to `/data/killus_fashion_products.xlsx`
   */
  const resetToDefaultExcel = () => {
    resetExcelProductsStorage();
    setIsLoadingProducts(true);
    loadCatalogWorkbookFromPublicExcel()
      .then((workbookData) => {
        if (workbookData && workbookData.products.length > 0) {
          setProducts(workbookData.products);
          setExcelCategories(workbookData.categories);
          setIsLiveSync(true);
          setExcelMetadata({
            isManaged: true,
            isCustomUpload: false,
            totalProducts: workbookData.products.length,
            lastImportDate: new Date().toISOString(),
            filename: 'killus_fashion_products.xlsx',
            version: '3.0',
          });
          setSelectedProductState((prev) => {
            if (!prev) return null;
            const updated = workbookData.products.find(
              (p) => p.id === prev.id || p.lotusUrl === prev.lotusUrl
            );
            return updated || prev;
          });
        }
      })
      .finally(() => setIsLoadingProducts(false));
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
      const workbookData = await loadCatalogWorkbookFromPublicExcel();
      if (workbookData && workbookData.products.length > 0) {
        setProducts(workbookData.products);
        setExcelCategories(workbookData.categories);
        setIsLiveSync(true);
        setExcelMetadata({
          isManaged: true,
          isCustomUpload: false,
          totalProducts: workbookData.products.length,
          lastImportDate: new Date().toISOString(),
          filename: 'killus_fashion_products.xlsx',
          version: '3.0',
        });
      }
    } catch (err) {
      console.warn('Excel sync notice, maintaining active catalog:', err);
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

  // ── Deep-link: open dedicated product page from /product/{id} or #product/{id} ──
  useEffect(() => {
    const syncProductFromUrl = () => {
      const productId = extractProductIdFromUrl();
      if (productId) {
        const found = products.find((p) => p.id === productId);
        if (found) {
          setSelectedProductState(found);
          setCurrentPageState('product-detail');
          document.title = found.seoTitle || `${found.name.split('|')[0].trim()} | KILLUS FASHION`;
          return;
        }
      }
      if (getInitialPage() !== 'product-detail') {
        setSelectedProductState(null);
      }
    };

    syncProductFromUrl();
    window.addEventListener('hashchange', syncProductFromUrl);
    window.addEventListener('popstate', syncProductFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncProductFromUrl);
      window.removeEventListener('popstate', syncProductFromUrl);
    };
  }, [products]);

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
    // Since Lotus iMall server is closed, route internally to our own catalog instead of a dead 403 link
    if (!url || url.includes('lotusimall.com') || url.startsWith('/')) {
      setCurrentPage('products');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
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

    const siteBase = window.location.origin;
    const totalAmount = enquiryCart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const totalPieces = enquiryCart.reduce((sum, item) => sum + item.quantity, 0);
    const summarySkuList: string[] = [];

    const itemsText = enquiryCart
      .map((item, idx) => {
        const productName = item.product.name.split('|')[0].trim();
        const productPageUrl = `${siteBase}/#product/${item.product.id}`;
        const rawImg = item.product.image;
        const productImageUrl = rawImg.startsWith('http') ? rawImg : `${window.location.origin}${rawImg}`;
        const hasValidMrp = item.product.originalPrice && item.product.originalPrice > item.product.price;
        const priceText = hasValidMrp
          ? `₹${item.product.price.toLocaleString('en-IN')} (MRP: ₹${item.product.originalPrice!.toLocaleString('en-IN')})`
          : `₹${item.product.price.toLocaleString('en-IN')}`;
        const itemSubtotal = item.product.price * item.quantity;
        const { skuId } = resolveInquiryIdentifiers(item.product, item.selectedSize);
        summarySkuList.push(skuId);

        const hasSizes = item.product.sizes && item.product.sizes.length > 0;
        const sizeText = item.selectedSize
          ? `*${item.selectedSize}*`
          : hasSizes
          ? '_(Please assist with available size)_'
          : 'Standard Fit';

        return [
          `🛍️ *Item ${idx + 1}:*`,
          `*${productName}*`,
          `🏷️ SKU ID: *${skuId}*`,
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
      `🏷️ SKU ID: *${summarySkuList.join(', ')}*`,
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

    if (product && !customMessage) {
      const qty = quantity && quantity >= 1 ? quantity : 1;
      sendCartWhatsAppEnquiry([{ product, quantity: qty, selectedSize }]);
      return;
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
        excelCategories,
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
        quickViewProduct,
        setQuickViewProduct,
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
