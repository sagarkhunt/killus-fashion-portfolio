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
  occasion: string;
  sareeType: string;
  inStock: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  isBridal?: boolean;
  rating?: number;
  reviewsCount?: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  itemCount: number;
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
  selectedBlouseOption?: string;
}

export interface FilterState {
  category: string;
  searchQuery: string;
  sortBy: 'featured' | 'newest' | 'price-asc' | 'price-desc';
  priceRange: [number, number];
}

export type Page = 'home' | 'products' | 'about' | 'contact';
