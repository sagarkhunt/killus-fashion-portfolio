import extractedGalleries from './extracted_galleries.json';
import { resolveProductGallery } from '../utils/imageResolver';

/**
 * Photoshoot pose galleries for KILLUS FASHION products.
 * Resolved cleanly through local bundled assets to prevent external CDN breaks.
 */
export const KNOWN_PRODUCT_GALLERIES: Record<string, string[]> = extractedGalleries as Record<string, string[]>;

/**
 * Returns the full array of pose photos for any product.
 * Guarantees that EVERY product has a valid local multi-pose gallery!
 */
export function getProductPoses(product: { id: string; image: string; gallery?: string[]; name?: string; category?: string; color?: string }): string[] {
  const known = KNOWN_PRODUCT_GALLERIES[product.id];
  if (known && known.length > 0) {
    return resolveProductGallery(known, product);
  }

  return resolveProductGallery(product.gallery, product);
}

/**
 * Color variants group for the Boys Trendy Striped Full Sleeve Shirt & Smart Formal Pant Set.
 */
export const STRIPED_SET_VARIANTS = [
  {
    id: 'lotus-3658799',
    colorName: 'Black & Beige',
    thumb: '/assets/products/kf-3658799-bla-bei/main.jpg',
  },
  {
    id: 'lotus-3658829',
    colorName: 'Brown & Black',
    thumb: '/assets/products/kf-3658829-bro-bla/main.jpg',
  },
  {
    id: 'lotus-3658839',
    colorName: 'Blue & Black',
    thumb: '/assets/products/kf-3658839-blu-bla/main.jpg',
  },
  {
    id: 'lotus-3658849',
    colorName: 'White & Black',
    thumb: '/assets/products/kf-3658849-whi-bla/main.jpg',
  },
  {
    id: 'lotus-3658809',
    colorName: 'White & Beige',
    thumb: '/assets/products/kf-3658809-whi-bei/main.jpg',
  },
  {
    id: 'lotus-3658819',
    colorName: 'Yellow & Black',
    thumb: '/assets/products/kf-3658819-yel-bla/main.jpg',
  },
];
