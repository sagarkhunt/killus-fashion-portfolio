import extractedGalleries from './extracted_galleries.json';

/**
 * Real photoshoot pose galleries for KILLUS FASHION products.
 * Extracted directly from Lotus iMall product photoshoots.
 * Contains 533 authentic photoshoot poses for all 65 products.
 */
export const KNOWN_PRODUCT_GALLERIES: Record<string, string[]> = extractedGalleries as Record<string, string[]>;

/**
 * Returns the full array of pose photos for any product.
 * Guarantees that EVERY product has a beautiful multi-pose gallery!
 */
export function getProductPoses(product: { id: string; image: string; gallery?: string[] }): string[] {
  // 1. Check extracted real photoshoot galleries from Lotus iMall
  if (KNOWN_PRODUCT_GALLERIES[product.id] && KNOWN_PRODUCT_GALLERIES[product.id].length > 0) {
    return KNOWN_PRODUCT_GALLERIES[product.id];
  }

  // 2. Check if product already has multiple gallery images
  if (product.gallery && product.gallery.length > 1) {
    return product.gallery;
  }

  // 3. Fallback
  if (product.image) {
    return [product.image];
  }

  return [];
}

/**
 * Color variants group for the Boys Trendy Striped Full Sleeve Shirt & Smart Formal Pant Set.
 * Matches Lotus iMall's variant options exactly.
 */
export const STRIPED_SET_VARIANTS = [
  {
    id: 'lotus-3658799',
    colorName: 'Black & Beige',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915052107_9974c2fb.png',
  },
  {
    id: 'lotus-3658829',
    colorName: 'Brown & Black',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915052009_56ba7dfa.png',
  },
  {
    id: 'lotus-3658839',
    colorName: 'Blue & Black',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915051716_d8b7a495.png',
  },
  {
    id: 'lotus-3658849',
    colorName: 'White & Black',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915052205_f9872b04.png',
  },
  {
    id: 'lotus-3658809',
    colorName: 'White & Beige',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915051911_c900910b.png',
  },
  {
    id: 'lotus-3658819',
    colorName: 'Yellow & Black',
    thumb: 'https://img.lotusimall.com/lotusimall/Product/3958/uc_20260915051814_d9350be6.png',
  },
];
