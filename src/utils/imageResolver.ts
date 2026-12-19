import { Product } from '../types';
import extractedGalleries from '../data/extracted_galleries.json';

/**
 * Central Local Image Resolver & Fallback Engine for KILLUS FASHION
 *
 * All product images live in structured SKU directories under `/assets/products/<sku>/`
 * (`main.jpg`, `gallery-2.jpg`, ...) with zero Lotus iMall CDN image dependencies.
 */

const GALLERY_MAP = extractedGalleries as Record<string, string[]>;

export const DEFAULT_FALLBACK_IMAGE = '/assets/products/kf-3618382-bla-bei/main.jpg';

/**
 * Checks whether a URL is empty or points to an external Lotus iMall CDN resource.
 */
export function isDeadLotusImageUrl(url?: string | null): boolean {
  if (!url || !url.trim()) return true;
  const lower = url.toLowerCase();
  return lower.includes('lotusimall.com') || lower.includes('img.lotusimall');
}

function isLegacyLocalPath(url?: string | null): boolean {
  if (!url) return true;
  return url.startsWith('/assets/kids/');
}

/**
 * Returns the canonical local main image and gallery array for any product.
 */
export function getLocalImagesForProduct(product: {
  id?: string;
  name?: string;
  category?: string;
  color?: string;
}): { primary: string; gallery: string[] } {
  const id = (product.id || '').toLowerCase();
  const known = GALLERY_MAP[id];
  if (known && known.length > 0) {
    return {
      primary: known[0],
      gallery: known,
    };
  }

  const text = `${id} ${(product.name || '').toLowerCase()} ${(product.color || '').toLowerCase()}`;
  const category = (product.category || '').toLowerCase();

  if (category.includes('girls') || text.includes('girls') || text.includes('girl')) {
    if (text.includes('blazer')) {
      const g = GALLERY_MAP['lotus-3638316'];
      return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
    }
    if (text.includes('gajraj') || text.includes('elephant') || text.includes('frock')) {
      const g = GALLERY_MAP['lotus-3638280'];
      return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
    }
    if (text.includes('floral') || text.includes('skirt')) {
      const g = GALLERY_MAP['lotus-3638343'];
      return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
    }
    const g = GALLERY_MAP['lotus-3619019'];
    return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
  }

  if (text.includes('bow tie') || text.includes('suspenders')) {
    const g = GALLERY_MAP['lotus-3638370'];
    return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
  }

  if (text.includes('striped')) {
    const g = GALLERY_MAP['lotus-3658799'];
    return { primary: g?.[0] || DEFAULT_FALLBACK_IMAGE, gallery: g || [DEFAULT_FALLBACK_IMAGE] };
  }

  return {
    primary: DEFAULT_FALLBACK_IMAGE,
    gallery: GALLERY_MAP['lotus-3618382'] || [DEFAULT_FALLBACK_IMAGE],
  };
}

/**
 * Resolves any image reference to its local `/assets/products/...` path.
 */
export function resolveProductImage(
  url?: string,
  product?: { id?: string; name?: string; category?: string; color?: string }
): string {
  const id = (product?.id || '').toLowerCase();
  const known = GALLERY_MAP[id];

  if (url && !isDeadLotusImageUrl(url)) {
    if (known && known.length > 0 && isLegacyLocalPath(url)) {
      return known[0];
    }
    return url;
  }
  return product ? getLocalImagesForProduct(product).primary : DEFAULT_FALLBACK_IMAGE;
}

/**
 * Resolves a product gallery to clean local `/assets/products/...` paths.
 */
export function resolveProductGallery(
  gallery?: string[],
  product?: { id?: string; name?: string; category?: string; color?: string; image?: string }
): string[] {
  const id = (product?.id || '').toLowerCase();
  const known = GALLERY_MAP[id];
  const valid = (gallery || []).filter(
    (u) => u && !isDeadLotusImageUrl(u) && (!known || !isLegacyLocalPath(u))
  );

  if (known && known.length > 0 && (!valid.length || valid[0] !== known[0])) {
    return known;
  }
  if (valid.length > 0) {
    return valid;
  }
  if (product) {
    return getLocalImagesForProduct(product).gallery;
  }
  return [DEFAULT_FALLBACK_IMAGE];
}

/**
 * Normalizes a full Product object to guarantee clean local assets.
 */
export function sanitizeProduct(p: Product): Product {
  const resolvedImage = resolveProductImage(p.image, p);
  const resolvedGallery = resolveProductGallery(p.gallery, { ...p, image: resolvedImage });
  const cleanDescription = (p.description || '')
    .replace(/Available on Lotus iMall\.?/gi, "Direct from Killu's Fashion official store.")
    .trim();

  return {
    ...p,
    image: resolvedImage,
    gallery: resolvedGallery,
    description: cleanDescription,
  };
}

/**
 * Safe React <img> onError handler preventing infinite fallback loops.
 */
export function handleImgError(
  e: React.SyntheticEvent<HTMLImageElement>,
  product?: { id?: string; name?: string; category?: string; color?: string }
): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = product ? getLocalImagesForProduct(product).primary : DEFAULT_FALLBACK_IMAGE;
}
