export type AvailabilityStatus = 'Active' | 'Out of Stock' | 'Inactive' | 'Deleted';

export interface Product {
  id: string;
  styleCode?: string;
  skuId?: string;
  variantSkusBySize?: Record<string, string>;
  name: string;
  brand?: string;
  category: string;
  subcategory?: string;
  price: number;
  originalPrice?: number;
  image: string;
  gallery?: string[];
  description: string;
  fabric: string;
  color: string;
  ageGroup: string;
  productType: string;
  occasion: string;
  inStock: boolean;
  isActive?: boolean;
  availabilityStatus?: AvailabilityStatus;
  displayOrder?: number;
  createdDate?: string;
  lastUpdatedDate?: string;
  isNew?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  rating?: number;
  reviewsCount?: number;
  amazonUrl?: string;
  lotusUrl?: string;
  discount?: string;
  sizes?: string[];
  // Rich product detail fields (Lotus-style)
  keyFeatures?: string[];
  seoTitle?: string;
  seoDescription?: string;
  searchKeywords?: string[];
  careInstructions?: string;
  countryOfOrigin?: string;
  slug?: string;
  selectedSize?: string;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  itemCount: number;
  amazonUrl?: string;
  lotusUrl?: string;
}

export interface Collection {
  id: string;
  name: string;
  label: string;
  description: string;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
}

export interface FilterState {
  category: string;
  searchQuery: string;
  sortBy: 'featured' | 'newest' | 'price-asc' | 'price-desc';
  priceRange: [number, number];
}

export type Page = 'home' | 'products' | 'product-detail' | 'about' | 'contact' | 'analytics';
