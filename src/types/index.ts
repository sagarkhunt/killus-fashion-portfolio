export interface Product {
  id: string;
  name: string;
  category: string;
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
  isNew?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  rating?: number;
  reviewsCount?: number;
  amazonUrl?: string;
  sizes?: string[];
}

export interface Category {
  id: string;
  name: string;
  image: string;
  itemCount: number;
  amazonUrl?: string;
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

export type Page = 'home' | 'products' | 'about' | 'contact';
