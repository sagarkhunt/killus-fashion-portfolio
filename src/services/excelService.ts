import ExcelJS from 'exceljs';
import { AvailabilityStatus, Product } from '../types';
import {
  isDeadLotusImageUrl,
  resolveProductImage,
  resolveProductGallery,
  sanitizeProduct,
} from '../utils/imageResolver';

export const STORE_CATALOG_PATH = '/Brands/killus-fashion';

export interface ExcelValidationIssue {
  row: number;
  productId?: string;
  field: string;
  type: 'error' | 'warning';
  message: string;
}

export interface ExcelCategoryInfo {
  id: string;
  name: string;
  subcategories: string[];
  totalProducts: number;
  activeProducts: number;
  featuredCount: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface ExcelImportResult {
  success: boolean;
  totalRows: number;
  validCount: number;
  errorCount: number;
  warningCount: number;
  duplicateCount: number;
  issues: ExcelValidationIssue[];
  products: Product[];
  categories?: ExcelCategoryInfo[];
  filename?: string;
}

export interface ExcelMergeReport {
  mergedProducts: Product[];
  insertedCount: number;
  updatedCount: number;
  deactivatedCount: number;
  deletedCount: number;
  unchangedCount: number;
}

export interface ExcelMetadata {
  isManaged: boolean;
  isCustomUpload?: boolean;
  totalProducts: number;
  lastImportDate: string | null;
  filename: string | null;
  version: string;
}

const STORAGE_DATA_KEY = 'killus_excel_products_data_v7';
const STORAGE_META_KEY = 'killus_excel_products_meta_v7';

// Comprehensive column name aliases supporting both new 20+ column schema and legacy templates
export const COLUMN_ALIASES: Record<string, string[]> = {
  id: ['product id', 'id', 'product_id', 'item id', 'lotus id'],
  styleCode: ['style code', 'stylecode', 'style_code', 'style', 'style no', 'style number', 'design code', 'parent style'],
  parentSku: ['parent sku', 'parent_sku', 'master sku'],
  variantSku: ['variant sku id', 'variant sku', 'variant_sku'],
  skuId: ['sku', 'sku id', 'skuid', 'sku_id', 'item sku', 'barcode', 'item code'],
  name: ['product name', 'name', 'title', 'product_name', 'item name'],
  brand: ['brand', 'brand name', 'manufacturer'],
  category: ['category', 'product category', 'dept'],
  subcategory: ['subcategory', 'sub category', 'sub-category', 'product type', 'producttype', 'type', 'item type'],
  description: ['product description', 'description', 'details', 'about'],
  image: [
    'main image path',
    'main image url',
    'primary image path',
    'primary image url',
    'image path',
    'image',
    'main image',
    'image url',
    'primary image',
    'photo url',
  ],
  additionalImages: [
    'additional image paths',
    'additional image urls',
    'additional images',
    'extra images',
  ],
  gallery: [
    'product gallery paths',
    'gallery image paths',
    'gallery image urls (semicolon separated)',
    'gallery',
    'gallery images',
    'photos',
    'poses',
  ],
  originalPrice: ['original price', 'original price (inr)', 'mrp', 'old price', 'regular price'],
  price: ['selling price', 'current price (inr)', 'price', 'current price', 'sale price', 'mrp selling'],
  discount: ['discount percentage', 'discount', 'discount %', 'off', 'offer'],
  sizes: ['available sizes', 'sizes', 'sizes list', 'size options', 'sizes (comma separated)'],
  size: ['size', 'single size', 'variant size', 'item size'],
  color: ['available colors', 'color', 'colour', 'shade', 'colors'],
  lotusUrl: ['product details url', 'canonical lotus url', 'lotus url', 'product url', 'canonical url', 'source url', 'url'],
  availabilityStatus: ['availability status', 'status', 'availability'],
  inStock: ['in stock', 'instock', 'stock status', 'in stock (true/false)'],
  isFeatured: ['featured product', 'is featured', 'featured', 'is_featured', 'is featured (true/false)'],
  displayOrder: ['display order', 'sort order', 'order', 'position', 'rank'],
  createdDate: ['created date', 'created at', 'date added'],
  lastUpdatedDate: ['last updated date', 'updated date', 'last updated', 'modified date'],
  fabric: ['fabric', 'material', 'cloth material'],
  ageGroup: ['age group', 'age', 'target age', 'age range'],
  occasion: ['occasion', 'wear occasion', 'usage'],
  isBestSeller: ['is best seller', 'best seller', 'bestseller', 'top seller', 'is best seller (true/false)'],
  isNew: ['is new', 'new', 'is_new', 'new arrival', 'is new (true/false)'],
  rating: ['rating', 'stars', 'product rating', 'rating (1 to 5)'],
  reviewsCount: ['reviews count', 'reviews', 'review count', 'ratings count'],
  keyFeatures: ['key features (semicolon separated)', 'key features', 'features', 'highlights', 'bullet points'],
  careInstructions: ['care instructions', 'care', 'washing instructions'],
  countryOfOrigin: ['country of origin', 'origin', 'made in'],
};

/**
 * Derives a clean Subcategory from productType / product name when not explicitly specified.
 */
export function deriveSubcategory(p: { subcategory?: string; productType?: string; category?: string; name?: string }): string {
  if (p.subcategory && p.subcategory.trim()) return p.subcategory.trim();
  const n = (p.name || '').toLowerCase();
  if (n.includes('skort')) return "Girls' Skort Co-Ord Sets";
  if (n.includes('blazer')) return "Girls' Blazer Dresses";
  if (n.includes('waistcoat')) return "Girls' Waistcoat Co-Ords";
  if (n.includes('gajraj') || n.includes('elephant') || n.includes('frock')) return "Girls' A-Line Dresses";
  if (n.includes('floral') && n.includes('skirt')) return "Girls' Skirt Co-Ord Sets";
  if (n.includes('mandarin') && n.includes('shorts')) return "Boys' Mandarin Collar Shorts Sets";
  if (n.includes('bow tie') || n.includes('suspender')) {
    return n.includes('shorts') ? "Boys' Checkered Shorts & Suspenders" : "Boys' Formal Bow-Tie Trouser Sets";
  }
  if (n.includes('cargo')) return "Boys' Full Sleeve Cargo Pant Sets";
  if (n.includes('striped') && n.includes('formal')) return "Boys' Striped Formal Pant Sets";
  if (n.includes('star print') || n.includes('ufo')) return "Boys' Printed Formal Sets";
  if (n.includes('shorts')) return "Boys' Printed Summer Shorts Sets";
  return p.productType || 'Designer Kids Wear';
}

export function deriveCategorySlug(raw: string): string {
  const lower = (raw || '').toLowerCase().trim();
  if (!lower) return 'girls-coord';
  if (lower === 'boys-clothing' || lower.includes('boy')) return 'boys-clothing';
  if (lower === 'girls-dresses' || (lower.includes('girl') && lower.includes('dress')) || lower === 'dresses') {
    return 'girls-dresses';
  }
  if (lower === 'girls-coord' || lower.includes('co-ord') || lower.includes('coord') || lower.includes('girl')) {
    return 'girls-coord';
  }
  if (lower === 'baby-wear' || lower.includes('baby') || lower.includes('infant')) return 'baby-wear';
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'girls-coord';
}

export function formatCategoryDisplayName(slug: string): string {
  const map: Record<string, string> = {
    'boys-clothing': "Boys' Clothing",
    'girls-coord': "Girls' Co-Ord Sets",
    'girls-dresses': "Girls' Dresses",
    'baby-wear': 'Baby Wear',
  };
  if (map[slug]) return map[slug];
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Generates or formats a Style Code for Killus Fashion apparel.
 */
export function generateStyleCode(p: { id?: string; styleCode?: string; name?: string }): string {
  if (p.styleCode && p.styleCode.trim()) return p.styleCode.trim();
  const rawId = p.id || '';
  const numId = rawId.replace(/[^0-9]/g, '');
  if (numId) return `KF-STYLE-${numId}`;
  return `KF-STYLE-${rawId.replace(/^lotus-|^kf-/, '').toUpperCase() || '001'}`;
}

/**
 * Generates or formats an SKU ID for a product color or specific size variant.
 */
export function generateSkuId(
  p: { id?: string; skuId?: string; color?: string; name?: string },
  size?: string
): string {
  if (!size && p.skuId && p.skuId.trim()) return p.skuId.trim();

  const rawId = p.id || '';
  const numId = rawId.replace(/[^0-9]/g, '') || rawId.replace(/^lotus-|^kf-/, '').toUpperCase() || 'ITEM';

  const colorStr = (p.color || '').trim();
  let colorCode = 'CLR';
  if (colorStr) {
    const parts = colorStr
      .split(/[&/+,]+/)
      .map((s) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 3));
    colorCode = parts.filter(Boolean).slice(0, 2).join('-') || colorStr.substring(0, 3).toUpperCase();
  }

  const baseSku = `KF-${numId}-${colorCode}`;
  if (size && size.trim()) {
    const cleanSize = size.trim().toUpperCase().replace(/\s+/g, '');
    return `${baseSku}-${cleanSize}`;
  }
  return baseSku;
}

/**
 * Resolves exact SKU ID & Style Code for WhatsApp order/product inquiries
 * using Excel Sheet 2 (`Variants`) size-wise SKUs when a size is chosen.
 */
export function resolveInquiryIdentifiers(
  p: Product,
  selectedSize?: string
): { skuId: string; styleCode: string; variantSku?: string } {
  const sizeKey = selectedSize?.trim();
  const skuMap = p.variantSkusBySize || {};
  let variantSku: string | undefined;
  if (sizeKey) {
    variantSku =
      skuMap[sizeKey] ||
      Object.entries(skuMap).find(([k]) => k.trim().toLowerCase() === sizeKey.toLowerCase())?.[1];
  }
  const styleCode = (p.styleCode || generateStyleCode(p)).trim();
  const parentOrBaseSku = (p.skuId || generateSkuId(p)).trim();
  const skuId = variantSku || styleCode || parentOrBaseSku;
  return { skuId, styleCode, variantSku };
}

function normalizeHeader(str: string): string {
  if (!str) return '';
  return String(str).toLowerCase().trim().replace(/[\s_-]+/g, ' ');
}

function mapRowHeaders(headerRow: ExcelJS.Row): Record<string, number> {
  const columnMap: Record<string, number> = {};
  headerRow.eachCell((cell, colNumber) => {
    const normalized = normalizeHeader(cell.text);
    let matchedField: string | null = null;
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (aliases.includes(normalized)) {
        matchedField = field;
        break;
      }
    }
    if (!matchedField) {
      let longestMatchLen = 0;
      for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
        for (const alias of aliases) {
          if (normalized.includes(alias) && alias.length > longestMatchLen) {
            longestMatchLen = alias.length;
            matchedField = field;
          }
        }
      }
    }
    if (matchedField && !columnMap[matchedField]) {
      columnMap[matchedField] = colNumber;
    }
  });
  return columnMap;
}

/**
 * Sorts kids clothing sizes logically from Months (6-12M, 9-12M...) to Years (1-2Y..11-12Y).
 */
export function sortKidSizes(sizes: string[]): string[] {
  const rank = (s: string): number => {
    const u = s.trim().toUpperCase();
    const firstNum = u.match(/^(\d+(?:\.\d+)?)/);
    if (u.endsWith('M')) {
      return firstNum ? parseFloat(firstNum[1]) : 0;
    }
    if (u.endsWith('Y')) {
      return firstNum ? 100 + parseFloat(firstNum[1]) * 10 : 300;
    }
    const std = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
    const idx = std.indexOf(u);
    return idx >= 0 ? 500 + idx : 900;
  };
  return Array.from(new Set(sizes.map((s) => s.trim()).filter(Boolean))).sort((a, b) => rank(a) - rank(b));
}

/**
 * Derives clean category & subcategory summaries directly from active products + Sheet 3 metadata.
 */
export function deriveExcelCategories(
  products: Product[],
  explicitSheetCategories?: ExcelCategoryInfo[]
): ExcelCategoryInfo[] {
  const nameMap = new Map<string, string>();
  (explicitSheetCategories || []).forEach((c) => {
    if (c.id && c.name) nameMap.set(c.id, c.name);
  });

  const catGroups = new Map<string, Product[]>();
  products
    .filter((p) => p.availabilityStatus !== 'Deleted')
    .forEach((p) => {
      const slug = p.category || 'uncategorized';
      if (!catGroups.has(slug)) catGroups.set(slug, []);
      catGroups.get(slug)!.push(p);
    });

  return Array.from(catGroups.entries()).map(([catId, items]) => {
    const activeItems = items.filter((p) => p.isActive !== false && p.availabilityStatus !== 'Inactive');
    const prices = items.map((p) => p.price).filter((n) => n > 0);
    const subs = Array.from(new Set(items.map((p) => (p.subcategory || '').trim()).filter(Boolean)));
    return {
      id: catId,
      name: nameMap.get(catId) || formatCategoryDisplayName(catId),
      subcategories: subs,
      totalProducts: items.length,
      activeProducts: activeItems.length,
      featuredCount: activeItems.filter((p) => p.isFeatured).length,
      minPrice: prices.length ? Math.min(...prices) : undefined,
      maxPrice: prices.length ? Math.max(...prices) : undefined,
    };
  });
}

function parseBool(val: any, defaultVal = false): boolean {
  if (val === undefined || val === null || val === '') return defaultVal;
  const s = String(val).toLowerCase().trim();
  if (['true', 'yes', '1', 'y', 'in stock', 'active', 'available'].includes(s)) return true;
  if (['false', 'no', '0', 'n', 'out of stock', 'inactive', 'deleted', 'disabled'].includes(s)) return false;
  return defaultVal;
}

function parseAvailability(rawStatus: any, rawInStock: any): {
  availabilityStatus: AvailabilityStatus;
  inStock: boolean;
  isActive: boolean;
} {
  const s = String(rawStatus || '').toLowerCase().trim();
  if (s === 'deleted' || s === 'delete' || s === 'removed') {
    return { availabilityStatus: 'Deleted', inStock: false, isActive: false };
  }
  if (s === 'inactive' || s === 'disabled' || s === 'discontinued' || s === 'hidden' || s === 'draft') {
    return { availabilityStatus: 'Inactive', inStock: false, isActive: false };
  }
  if (s === 'out of stock' || s === 'out_of_stock' || s === 'sold out' || s === 'unavailable') {
    return { availabilityStatus: 'Out of Stock', inStock: false, isActive: true };
  }
  if (s === 'active' || s === 'in stock' || s === 'available') {
    return { availabilityStatus: 'Active', inStock: true, isActive: true };
  }
  const inStock = parseBool(rawInStock, true);
  return {
    availabilityStatus: inStock ? 'Active' : 'Out of Stock',
    inStock,
    isActive: true,
  };
}

function extractRawCellValue(cell: ExcelJS.Cell): any {
  const val: any = cell?.value;
  if (val === undefined || val === null) return undefined;
  if (typeof val === 'object') {
    if ('result' in val && val.result !== undefined) return val.result;
    if ('richText' in val && Array.isArray(val.richText)) {
      return val.richText.map((part: any) => part?.text || '').join('');
    }
    if ('text' in val && val.text !== undefined) return val.text;
    if (val instanceof Date) return val;
  }
  return val;
}

function extractCellText(cell: ExcelJS.Cell): string {
  const raw = extractRawCellValue(cell);
  if (raw === undefined || raw === null) {
    return cell?.text ? String(cell.text).trim() : '';
  }
  if (raw instanceof Date && !isNaN(raw.getTime())) {
    return raw.toISOString().split('T')[0];
  }
  const s = String(raw).trim();
  if (s && s !== '[object Object]') return s;
  return cell?.text ? String(cell.text).trim() : '';
}

function extractNumericCell(cell: ExcelJS.Cell): number | undefined {
  const raw = extractRawCellValue(cell);
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'number') return isNaN(raw) ? undefined : raw;
  const cleaned = String(raw).replace(/,/g, '').replace(/[^\d.-]/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === '.') return undefined;
  const n = parseFloat(cleaned);
  return isNaN(n) ? undefined : n;
}

export function getValidDiscountPct(price?: number, originalPrice?: number): number | null {
  if (
    typeof price !== 'number' ||
    typeof originalPrice !== 'number' ||
    isNaN(price) ||
    isNaN(originalPrice) ||
    price <= 0 ||
    originalPrice <= price
  ) {
    return null;
  }
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return pct > 0 ? pct : null;
}

function parseNumber(val: any, defaultVal = 0): number {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (typeof val === 'object' && 'result' in val && val.result !== undefined) {
    return parseNumber(val.result, defaultVal);
  }
  if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
  const cleaned = String(val).replace(/,/g, '').replace(/[^\d.-]/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === '.') return defaultVal;
  const n = parseFloat(cleaned);
  return isNaN(n) ? defaultVal : n;
}

function parseList(val: any, delimiter = ';'): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  return String(val)
    .split(new RegExp(`[${delimiter}\n\r]+`))
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSizesList(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  return String(val)
    .split(/[,;/\n\r]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatDateCell(val: any, fallback: string): string {
  if (!val) return fallback;
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  if (!str) return fallback;
  return str.slice(0, 10);
}

function colNumberToLetter(col: number): string {
  let letter = '';
  let c = col;
  while (c > 0) {
    const mod = (c - 1) % 26;
    letter = String.fromCharCode(65 + mod) + letter;
    c = Math.floor((c - mod) / 26);
  }
  return letter;
}

/**
 * Validates and parses an Excel workbook (.xlsx / .xls) in browser or Node.
 */
export async function parseAndValidateExcel(
  fileOrBuffer: File | ArrayBuffer,
  filename = 'catalog.xlsx'
): Promise<ExcelImportResult> {
  const issues: ExcelValidationIssue[] = [];
  const validProductsMap = new Map<string, Product>();
  const skuToIdMap = new Map<string, string>();
  let duplicateCount = 0;
  let totalRows = 0;
  const todayIso = new Date().toISOString().split('T')[0];

  try {
    const workbook = new ExcelJS.Workbook();
    const buffer = fileOrBuffer instanceof File ? await fileOrBuffer.arrayBuffer() : fileOrBuffer;
    await workbook.xlsx.load(buffer);

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      return {
        success: false,
        totalRows: 0,
        validCount: 0,
        errorCount: 1,
        warningCount: 0,
        duplicateCount: 0,
        issues: [{ row: 0, field: 'sheet', type: 'error', message: 'Excel workbook contains no sheets' }],
        products: [],
        filename,
      };
    }

    // Map headers using exact first, then longest substring match
    const headerRow = worksheet.getRow(1);
    const columnMap: Record<string, number> = {};

    headerRow.eachCell((cell, colNumber) => {
      const normalized = normalizeHeader(cell.text);
      let matchedField: string | null = null;
      for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
        if (aliases.includes(normalized)) {
          matchedField = field;
          break;
        }
      }
      if (!matchedField) {
        let longestMatchLen = 0;
        for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
          for (const alias of aliases) {
            if (normalized.includes(alias) && alias.length > longestMatchLen) {
              longestMatchLen = alias.length;
              matchedField = field;
            }
          }
        }
      }
      if (matchedField && !columnMap[matchedField]) {
        columnMap[matchedField] = colNumber;
      }
    });

    // Required column checks: allow matching via Product ID or SKU + Product Name + Price
    const missingFields: string[] = [];
    if (!columnMap.id && !columnMap.skuId) missingFields.push('Product ID / SKU');
    if (!columnMap.name) missingFields.push('Product Name');
    if (!columnMap.price) missingFields.push('Selling Price');

    if (missingFields.length > 0) {
      return {
        success: false,
        totalRows: 0,
        validCount: 0,
        errorCount: missingFields.length,
        warningCount: 0,
        duplicateCount: 0,
        issues: missingFields.map((f) => ({
          row: 1,
          field: f,
          type: 'error',
          message: `Required column missing from Excel header: "${f}"`,
        })),
        products: [],
        filename,
      };
    }

    // Read Sheet 2 (Variants), Sheet 3 (Categories), and Sheet 4 (Product Images)
    // User edits on Sheet 2 ("Variants (Color & Size-Wise)") take precedence for Selling Price,
    // Original Price, Style Code, Parent SKU, Sizes, and Variant Metadata.
    const variantsSheet = workbook.worksheets.find((ws, idx) => idx > 0 && normalizeHeader(ws.name).includes('variant'));
    const variantSizesByPid = new Map<string, Set<string>>();
    const variantDataByPid = new Map<
      string,
      {
        price?: number;
        originalPrice?: number;
        styleCode?: string;
        parentSku?: string;
        variantSku?: string;
        color?: string;
        ageGroup?: string;
        category?: string;
        subcategory?: string;
        fabric?: string;
        image?: string;
        variantSkusBySize: Record<string, string>;
        hasActiveRow: boolean;
        lastStatus?: string;
      }
    >();
    if (variantsSheet && variantsSheet.rowCount > 1) {
      const vColMap = mapRowHeaders(variantsSheet.getRow(1));
      const pidCol = vColMap.id || 4;
      const vSkuCol = vColMap.variantSku;
      const vStyleCol = vColMap.styleCode;
      const vParentSkuCol = vColMap.parentSku || vColMap.skuId;
      const vColorCol = vColMap.color;
      const sizeCol = vColMap.size || 7;
      const vAgeCol = vColMap.ageGroup;
      const vCatCol = vColMap.category;
      const vSubCol = vColMap.subcategory;
      const vPriceCol = vColMap.price;
      const vOriginalPriceCol = vColMap.originalPrice;
      const statusCol = vColMap.availabilityStatus || vColMap.inStock || 14;
      const vFabricCol = vColMap.fabric;
      const vImageCol = vColMap.image;

      for (let r = 2; r <= variantsSheet.rowCount; r++) {
        const vRow = variantsSheet.getRow(r);
        const pid = extractCellText(vRow.getCell(pidCol)).toLowerCase();
        if (!pid) continue;
        const sz = extractCellText(vRow.getCell(sizeCol));
        const st = extractCellText(vRow.getCell(statusCol)).toLowerCase();
        const isActiveVariant = st !== 'deleted' && st !== 'inactive';

        let entry = variantDataByPid.get(pid);
        if (!entry) {
          entry = { variantSkusBySize: {}, hasActiveRow: false };
          variantDataByPid.set(pid, entry);
        }
        if (st) entry.lastStatus = st;
        if (!isActiveVariant) continue;

        entry.hasActiveRow = true;
        if (sz) {
          if (!variantSizesByPid.has(pid)) variantSizesByPid.set(pid, new Set());
          variantSizesByPid.get(pid)!.add(sz);
        }

        const vp = vPriceCol ? extractNumericCell(vRow.getCell(vPriceCol)) : undefined;
        const vmrp = vOriginalPriceCol ? extractNumericCell(vRow.getCell(vOriginalPriceCol)) : undefined;
        if (entry.price === undefined && vp !== undefined && vp > 0) entry.price = vp;
        if (entry.originalPrice === undefined && vmrp !== undefined && vmrp > 0) entry.originalPrice = vmrp;
        if (!entry.styleCode && vStyleCol) entry.styleCode = extractCellText(vRow.getCell(vStyleCol)) || undefined;
        if (!entry.parentSku && vParentSkuCol) entry.parentSku = extractCellText(vRow.getCell(vParentSkuCol)) || undefined;
        const rowVarSku = vSkuCol ? extractCellText(vRow.getCell(vSkuCol)) : '';
        if (!entry.variantSku && rowVarSku) entry.variantSku = rowVarSku;
        if (sz && rowVarSku) entry.variantSkusBySize[sz] = rowVarSku;
        if (!entry.color && vColorCol) entry.color = extractCellText(vRow.getCell(vColorCol)) || undefined;
        if (!entry.ageGroup && vAgeCol) entry.ageGroup = extractCellText(vRow.getCell(vAgeCol)) || undefined;
        if (!entry.category && vCatCol) entry.category = extractCellText(vRow.getCell(vCatCol)) || undefined;
        if (!entry.subcategory && vSubCol) entry.subcategory = extractCellText(vRow.getCell(vSubCol)) || undefined;
        if (!entry.fabric && vFabricCol) entry.fabric = extractCellText(vRow.getCell(vFabricCol)) || undefined;
        if (!entry.image && vImageCol) entry.image = extractCellText(vRow.getCell(vImageCol)) || undefined;
      }
    }

    const categoriesSheet = workbook.worksheets.find((ws) => normalizeHeader(ws.name) === 'categories');
    const explicitCategories: ExcelCategoryInfo[] = [];
    if (categoriesSheet && categoriesSheet.rowCount > 1) {
      for (let r = 2; r <= categoriesSheet.rowCount; r++) {
        const cRow = categoriesSheet.getRow(r);
        const cid = String(cRow.getCell(1).text || '').trim();
        const cname = String(cRow.getCell(2).text || '').trim();
        if (!cid) continue;
        explicitCategories.push({
          id: deriveCategorySlug(cid),
          name: cname || formatCategoryDisplayName(cid),
          subcategories: parseList(cRow.getCell(3).text, ';'),
          totalProducts: parseNumber(cRow.getCell(4).value, 0),
          activeProducts: parseNumber(cRow.getCell(5).value, 0),
          featuredCount: parseNumber(cRow.getCell(6).value, 0),
          minPrice: parseNumber(cRow.getCell(7).value, 0) || undefined,
          maxPrice: parseNumber(cRow.getCell(8).value, 0) || undefined,
        });
      }
    }

    // Optional: read Product Images sheet if present to enrich galleries
    const imagesSheet = workbook.worksheets.find((ws) => normalizeHeader(ws.name) === 'product images');
    const imagesByProductId = new Map<string, string[]>();
    if (imagesSheet && imagesSheet.rowCount > 1) {
      for (let r = 2; r <= imagesSheet.rowCount; r++) {
        const imgRow = imagesSheet.getRow(r);
        const pid = String(imgRow.getCell(1).text || '').trim();
        const url = String(imgRow.getCell(6).text || imgRow.getCell(5).text || '').trim();
        if (pid && url && !isDeadLotusImageUrl(url)) {
          if (!imagesByProductId.has(pid)) imagesByProductId.set(pid, []);
          imagesByProductId.get(pid)!.push(url);
        }
      }
    }

    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);
      const hasValues =
        row.values &&
        (row.values as any[]).some((v) => v !== null && v !== undefined && String(v).trim() !== '');
      if (!hasValues) continue;

      totalRows++;

      const getVal = (field: string): string | undefined => {
        const colNum = columnMap[field];
        if (!colNum) return undefined;
        const text = extractCellText(row.getCell(colNum));
        return text !== '' ? text : undefined;
      };

      const getNum = (field: string): number | undefined => {
        const colNum = columnMap[field];
        if (!colNum) return undefined;
        return extractNumericCell(row.getCell(colNum));
      };

      const idRaw = getVal('id')?.trim() || '';
      const skuRaw = getVal('skuId')?.trim() || '';
      const nameRaw = getVal('name')?.trim() || '';
      const priceRaw = getVal('price');
      const imageRaw = getVal('image')?.trim() || '';

      if (!idRaw && !skuRaw) {
        issues.push({ row: rowNumber, field: 'id', type: 'error', message: 'Missing both Product ID and SKU' });
        continue;
      }
      const id = idRaw || `kf-${skuRaw.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const dedupeKey = id.toLowerCase();
      const matchedIdFromSku = skuRaw ? skuToIdMap.get(skuRaw.toLowerCase()) : undefined;
      const effectiveKey = validProductsMap.has(dedupeKey)
        ? dedupeKey
        : matchedIdFromSku
        ? matchedIdFromSku.toLowerCase()
        : dedupeKey;

      if (!nameRaw) {
        issues.push({ row: rowNumber, productId: id, field: 'name', type: 'error', message: 'Missing Product Name' });
        continue;
      }

      const variantData = variantDataByPid.get(dedupeKey);
      const parsedSellingPrice =
        variantData?.price !== undefined && variantData.price > 0
          ? variantData.price
          : getNum('price');
      if (parsedSellingPrice === undefined || parsedSellingPrice <= 0) {
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'price',
          type: 'error',
          message: `Invalid Selling Price "${priceRaw ?? ''}" - must be a positive number`,
        });
        continue;
      }
      const price = parsedSellingPrice;

      const existingProduct = validProductsMap.get(effectiveKey);
      if (existingProduct) {
        duplicateCount++;
        if (!existingProduct.sizes) existingProduct.sizes = [];
        const extraSizes = parseSizesList(getVal('sizes') || getVal('size'));
        extraSizes.forEach((sz) => {
          if (sz && !existingProduct.sizes!.includes(sz)) {
            existingProduct.sizes!.push(sz);
          }
        });
        if (!existingProduct.styleCode && getVal('styleCode')) existingProduct.styleCode = getVal('styleCode');
        if (!existingProduct.skuId && skuRaw) existingProduct.skuId = skuRaw;
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'id',
          type: 'warning',
          message: `Duplicate Product ID/SKU "${id}" detected — merged sizes cleanly instead of duplicating.`,
        });
        continue;
      }

      const categoryRaw = variantData?.category || getVal('category')?.trim() || '';
      const category = categoryRaw ? deriveCategorySlug(categoryRaw) : 'uncategorized';
      const subcategory = variantData?.subcategory || getVal('subcategory')?.trim() || '';
      const color = variantData?.color || getVal('color')?.trim() || '';
      const brand = getVal('brand')?.trim() || '';

      let image = variantData?.image || imageRaw;
      if (!image) {
        image = resolveProductImage(undefined, { id, name: nameRaw, category, color });
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'image',
          type: 'warning',
          message: `Missing Main Image URL — assigned matching local asset "${image}"`,
        });
      } else if (isDeadLotusImageUrl(image)) {
        image = resolveProductImage(image, { id, name: nameRaw, category, color });
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'image',
          type: 'warning',
          message: `Replaced discontinued Lotus iMall URL with local asset "${image}"`,
        });
      }

      const parsedOriginalPrice = variantData?.originalPrice ?? getNum('originalPrice');
      const originalPrice =
        parsedOriginalPrice !== undefined && parsedOriginalPrice > 0 ? parsedOriginalPrice : undefined;
      const validDiscountPct = getValidDiscountPct(price, originalPrice);
      const discount = validDiscountPct !== null ? `${validDiscountPct}% OFF` : '';

      const styleCode = variantData?.styleCode || getVal('styleCode')?.trim() || generateStyleCode({ id, name: nameRaw });
      const skuId = variantData?.parentSku || skuRaw || variantData?.variantSku || generateSkuId({ id, color, name: nameRaw });

      const sheetExtraImages = imagesByProductId.get(id) || [];
      const parsedAdditional = parseList(getVal('additionalImages'), ';');
      const parsedGallery = parseList(getVal('gallery'), ';');
      const combinedGallery = Array.from(new Set([...parsedGallery, ...parsedAdditional, ...sheetExtraImages]));
      let gallery = resolveProductGallery(combinedGallery, { id, name: nameRaw, category, color, image });
      if (!gallery.includes(image)) gallery.unshift(image);

      const keyFeaturesRaw = getVal('keyFeatures');
      const keyFeatures = keyFeaturesRaw ? parseList(keyFeaturesRaw, ';') : undefined;

      const variantSizes = Array.from(variantSizesByPid.get(dedupeKey) || []);
      const sheet1Sizes = parseSizesList(getVal('sizes') || getVal('size'));
      const sizes = sortKidSizes(variantSizes.length > 0 ? variantSizes : sheet1Sizes);
      const fabric = variantData?.fabric || getVal('fabric')?.trim() || '';
      const ageGroup = variantData?.ageGroup || getVal('ageGroup')?.trim() || '';
      const allVariantsDisabled =
        variantData !== undefined &&
        !variantData.hasActiveRow &&
        (variantData.lastStatus === 'inactive' || variantData.lastStatus === 'deleted');
      const statusInfo = allVariantsDisabled
        ? parseAvailability(variantData?.lastStatus, false)
        : parseAvailability(getVal('availabilityStatus'), getVal('inStock'));
      const displayOrder = getNum('displayOrder') ?? validProductsMap.size + 1;
      const createdDate = getVal('createdDate') ? formatDateCell(getVal('createdDate'), '') : undefined;
      const lastUpdatedDate = getVal('lastUpdatedDate') ? formatDateCell(getVal('lastUpdatedDate'), todayIso) : undefined;
      const parsedRating = getNum('rating');
      const parsedReviewsCount = getNum('reviewsCount');

      const product: Product = {
        id,
        styleCode,
        skuId,
        ...(variantData && Object.keys(variantData.variantSkusBySize).length > 0
          ? { variantSkusBySize: variantData.variantSkusBySize }
          : {}),
        name: nameRaw,
        brand,
        category,
        subcategory,
        price,
        ...(originalPrice !== undefined ? { originalPrice } : {}),
        discount,
        fabric,
        color,
        ageGroup,
        productType: subcategory,
        occasion: getVal('occasion')?.trim() || '',
        sizes,
        inStock: statusInfo.inStock,
        isActive: statusInfo.isActive,
        availabilityStatus: statusInfo.availabilityStatus,
        displayOrder,
        ...(createdDate ? { createdDate } : {}),
        ...(lastUpdatedDate ? { lastUpdatedDate } : {}),
        isFeatured: parseBool(getVal('isFeatured'), false),
        isBestSeller: parseBool(getVal('isBestSeller'), false),
        isNew: parseBool(getVal('isNew'), false),
        ...(parsedRating !== undefined && parsedRating > 0 ? { rating: parsedRating } : {}),
        ...(parsedReviewsCount !== undefined && parsedReviewsCount >= 0
          ? { reviewsCount: Math.round(parsedReviewsCount) }
          : {}),
        image,
        gallery,
        description: (getVal('description')?.trim() || '').replace(
          /Available on Lotus iMall\.?/gi,
          "Direct from Killu's Fashion official store."
        ),
        ...(keyFeatures && keyFeatures.length > 0 ? { keyFeatures } : {}),
        ...(getVal('careInstructions')?.trim() ? { careInstructions: getVal('careInstructions')?.trim() } : {}),
        ...(getVal('countryOfOrigin')?.trim() ? { countryOfOrigin: getVal('countryOfOrigin')?.trim() } : {}),
        lotusUrl:
          getVal('lotusUrl') && !isDeadLotusImageUrl(getVal('lotusUrl'))
            ? getVal('lotusUrl')?.trim()
            : `${STORE_CATALOG_PATH}#product/${id}`,
      };

      validProductsMap.set(dedupeKey, product);
      if (skuId) skuToIdMap.set(skuId.toLowerCase(), id);
    }

    const finalProducts = Array.from(validProductsMap.values());
    const finalCategories = deriveExcelCategories(finalProducts, explicitCategories);
    const errorCount = issues.filter((i) => i.type === 'error').length;
    const warningCount = issues.filter((i) => i.type === 'warning').length;

    return {
      success: errorCount === 0 && finalProducts.length > 0,
      totalRows,
      validCount: finalProducts.length,
      errorCount,
      warningCount,
      duplicateCount,
      issues,
      products: finalProducts,
      categories: finalCategories,
      filename,
    };
  } catch (err: any) {
    return {
      success: false,
      totalRows: 0,
      validCount: 0,
      errorCount: 1,
      warningCount: 0,
      duplicateCount: 0,
      issues: [{ row: 0, field: 'file', type: 'error', message: `Excel read error: ${err.message}` }],
      products: [],
      filename,
    };
  }
}

/**
 * Matches imported products against existing catalog using Product ID OR SKU.
 * - Updates matched records without creating duplicates
 * - Inserts new products cleanly
 * - Deletes or deactivates products based on Availability Status or syncMode ('merge' | 'replace')
 */
export function mergeImportedProducts(
  existingProducts: Product[],
  importedProducts: Product[],
  syncMode: 'merge' | 'replace' = 'merge'
): ExcelMergeReport {
  const resultList = existingProducts.map((p) => ({ ...p }));
  const matchedExistingIndices = new Set<number>();

  let insertedCount = 0;
  let updatedCount = 0;
  let deactivatedCount = 0;
  let deletedCount = 0;

  const findExistingIndex = (imp: Product): number => {
    const byId = resultList.findIndex((p) => p.id.toLowerCase() === imp.id.toLowerCase());
    if (byId !== -1) return byId;
    if (imp.skuId) {
      const skuLower = imp.skuId.toLowerCase();
      return resultList.findIndex((p) => (p.skuId || '').toLowerCase() === skuLower);
    }
    return -1;
  };

  const toDeleteIds = new Set<string>();

  for (const imp of importedProducts) {
    const idx = findExistingIndex(imp);
    if (imp.availabilityStatus === 'Deleted') {
      if (idx !== -1) {
        toDeleteIds.add(resultList[idx].id.toLowerCase());
        deletedCount++;
      }
      continue;
    }

    if (idx !== -1) {
      matchedExistingIndices.add(idx);
      const prev = resultList[idx];
      resultList[idx] = sanitizeProduct({
        ...prev,
        ...imp,
        id: prev.id, // preserve canonical ID even when matched via SKU
        createdDate: imp.createdDate || prev.createdDate,
        lastUpdatedDate: imp.lastUpdatedDate || new Date().toISOString().split('T')[0],
      });
      if (imp.availabilityStatus === 'Inactive' || imp.isActive === false) {
        deactivatedCount++;
      } else {
        updatedCount++;
      }
    } else {
      resultList.push(sanitizeProduct(imp));
      matchedExistingIndices.add(resultList.length - 1);
      if (imp.availabilityStatus === 'Inactive' || imp.isActive === false) {
        deactivatedCount++;
      } else {
        insertedCount++;
      }
    }
  }

  let finalProducts: Product[];
  if (syncMode === 'replace') {
    const importedIds = new Set(importedProducts.filter((p) => p.availabilityStatus !== 'Deleted').map((p) => p.id.toLowerCase()));
    const importedSkus = new Set(importedProducts.filter((p) => p.availabilityStatus !== 'Deleted' && p.skuId).map((p) => p.skuId!.toLowerCase()));

    finalProducts = resultList.filter((p) => {
      if (toDeleteIds.has(p.id.toLowerCase())) return false;
      const kept =
        importedIds.has(p.id.toLowerCase()) ||
        (p.skuId ? importedSkus.has(p.skuId.toLowerCase()) : false);
      if (!kept) deletedCount++;
      return kept;
    });
  } else {
    finalProducts = resultList.filter((p) => !toDeleteIds.has(p.id.toLowerCase()));
  }

  const unchangedCount = Math.max(0, existingProducts.length - updatedCount - deactivatedCount - (syncMode === 'replace' ? deletedCount : 0));

  finalProducts.sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

  return {
    mergedProducts: finalProducts,
    insertedCount,
    updatedCount,
    deactivatedCount,
    deletedCount,
    unchangedCount,
  };
}

/**
 * Generates a formatted multi-sheet Excel workbook from products and downloads it.
 * Sheets:
 * 1. Products (20+ columns including Brand, Subcategory, Display Order, Created/Updated Dates, AutoFilter, INR formats)
 * 2. Variants (Color & Size-Wise)
 * 3. Categories
 * 4. Product Images
 */
export async function buildExcelWorkbook(
  products: Product[],
  exportType: 'all' | 'catalog' | 'variants' = 'all'
): Promise<ExcelJS.Workbook> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.created = new Date();
  const todayIso = new Date().toISOString().split('T')[0];

  // ── SHEET 1: Master Products Catalog ──
  if (exportType === 'all' || exportType === 'catalog') {
    const worksheet = workbook.addWorksheet('Killus Catalog (Color-Wise)', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    });

    worksheet.columns = [
      { header: 'Product ID', key: 'id', width: 18 },
      { header: 'Style Code', key: 'styleCode', width: 20 },
      { header: 'SKU', key: 'skuId', width: 24 },
      { header: 'Product Name', key: 'name', width: 46 },
      { header: 'Brand', key: 'brand', width: 18 },
      { header: 'Category', key: 'category', width: 18 },
      { header: 'Subcategory', key: 'subcategory', width: 26 },
      { header: 'Product Description', key: 'description', width: 52 },
      { header: 'Main Image Path', key: 'image', width: 42 },
      { header: 'Additional Image Paths', key: 'additionalImages', width: 52 },
      { header: 'Product Gallery Paths', key: 'gallery', width: 56 },
      { header: 'Original Price', key: 'originalPrice', width: 16 },
      { header: 'Selling Price', key: 'price', width: 16 },
      { header: 'Discount Percentage', key: 'discount', width: 20 },
      { header: 'Available Sizes', key: 'sizes', width: 32 },
      { header: 'Available Colors', key: 'color', width: 22 },
      { header: 'Product Details URL', key: 'lotusUrl', width: 42 },
      { header: 'Availability Status', key: 'availabilityStatus', width: 19 },
      { header: 'Featured Product', key: 'isFeatured', width: 17 },
      { header: 'Display Order', key: 'displayOrder', width: 15 },
      { header: 'Created Date', key: 'createdDate', width: 15 },
      { header: 'Last Updated Date', key: 'lastUpdatedDate', width: 18 },
      { header: 'Fabric', key: 'fabric', width: 24 },
      { header: 'Age Group', key: 'ageGroup', width: 16 },
      { header: 'Occasion', key: 'occasion', width: 22 },
      { header: 'Is Best Seller', key: 'isBestSeller', width: 15 },
      { header: 'Is New', key: 'isNew', width: 12 },
      { header: 'Rating', key: 'rating', width: 12 },
      { header: 'Reviews Count', key: 'reviewsCount', width: 15 },
      { header: 'Key Features', key: 'keyFeatures', width: 46 },
      { header: 'Care Instructions', key: 'careInstructions', width: 36 },
      { header: 'Country of Origin', key: 'countryOfOrigin', width: 18 },
    ];

    const headerRow = worksheet.getRow(1);
    headerRow.height = 32;
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF120E24' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = { bottom: { style: 'medium', color: { argb: 'FFE11D48' } } };
    });

    products.forEach((p, index) => {
      const originalPrice = p.originalPrice;
      const validDiscountPct = getValidDiscountPct(p.price, originalPrice);
      const computedDiscount = validDiscountPct !== null ? `${validDiscountPct}% OFF` : '';
      const availStatus: AvailabilityStatus =
        p.availabilityStatus || (p.isActive === false ? 'Inactive' : p.inStock ? 'Active' : 'Out of Stock');

      const row = worksheet.addRow({
        id: p.id,
        styleCode: generateStyleCode(p),
        skuId: generateSkuId(p),
        name: p.name,
        brand: p.brand || '',
        category: p.category,
        subcategory: p.subcategory || '',
        description: p.description || '',
        image: p.image,
        additionalImages: (p.gallery || []).filter((u) => u && u !== p.image).join(' ; '),
        gallery: (p.gallery || [p.image]).join(' ; '),
        originalPrice: originalPrice ?? null,
        price: p.price,
        discount: computedDiscount,
        sizes: (p.sizes || []).join(', '),
        color: p.color || '',
        lotusUrl: p.lotusUrl || `${STORE_CATALOG_PATH}#product/${p.id}`,
        availabilityStatus: availStatus,
        isFeatured: p.isFeatured ? 'TRUE' : 'FALSE',
        displayOrder: p.displayOrder ?? index + 1,
        createdDate: p.createdDate || '',
        lastUpdatedDate: p.lastUpdatedDate || todayIso,
        fabric: p.fabric || '',
        ageGroup: p.ageGroup || '',
        occasion: p.occasion || '',
        isBestSeller: p.isBestSeller ? 'TRUE' : 'FALSE',
        isNew: p.isNew ? 'TRUE' : 'FALSE',
        rating: p.rating ?? null,
        reviewsCount: p.reviewsCount ?? null,
        keyFeatures: (p.keyFeatures || []).join(' ; '),
        careInstructions: p.careInstructions || '',
        countryOfOrigin: p.countryOfOrigin || '',
      });

      row.height = 24;
      const isEven = index % 2 === 0;
      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Calibri', size: 10 };
        cell.alignment = { vertical: 'middle' };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isEven ? 'FFFFFFFF' : 'FFF9FAFB' },
        };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        };

        if ([12, 13].includes(colNumber)) {
          cell.numFmt = '₹#,##0';
          cell.alignment = { vertical: 'middle', horizontal: 'right' };
        } else if ([1, 2, 3, 5, 6, 14, 18, 19, 20, 21, 22, 24, 26, 27, 28, 29, 32].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        }
      });
    });

    worksheet.autoFilter = `A1:${colNumberToLetter(worksheet.columnCount)}${Math.max(2, products.length + 1)}`;
  }

  // ── SHEET 2: Color & Size Variants (SKU Matrix) ──
  if (exportType === 'all' || exportType === 'variants') {
    const variantSheet = workbook.addWorksheet('Variants (Color & Size-Wise)', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    });

    variantSheet.columns = [
      { header: 'Variant SKU ID', key: 'variantSku', width: 28 },
      { header: 'Style Code', key: 'styleCode', width: 20 },
      { header: 'Parent SKU', key: 'parentSku', width: 22 },
      { header: 'Product ID', key: 'id', width: 18 },
      { header: 'Product Name', key: 'name', width: 45 },
      { header: 'Color', key: 'color', width: 20 },
      { header: 'Size', key: 'size', width: 14 },
      { header: 'Age Group', key: 'ageGroup', width: 16 },
      { header: 'Category', key: 'category', width: 18 },
      { header: 'Subcategory', key: 'subcategory', width: 24 },
      { header: 'Selling Price', key: 'price', width: 16 },
      { header: 'Original Price', key: 'originalPrice', width: 16 },
      { header: 'Discount', key: 'discount', width: 14 },
      { header: 'Availability Status', key: 'availabilityStatus', width: 18 },
      { header: 'Fabric', key: 'fabric', width: 24 },
      { header: 'Main Image Path', key: 'image', width: 42 },
      { header: 'Product Details URL', key: 'lotusUrl', width: 42 },
    ];

    const vHeaderRow = variantSheet.getRow(1);
    vHeaderRow.height = 32;
    vHeaderRow.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF065F46' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = { bottom: { style: 'medium', color: { argb: 'FF10B981' } } };
    });

    let rowIndex = 0;
    products.forEach((p) => {
      const styleCode = generateStyleCode(p);
      const parentSku = generateSkuId(p);
      const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : [''];
      const validDiscountPct = getValidDiscountPct(p.price, p.originalPrice);
      const computedDiscount = validDiscountPct !== null ? `${validDiscountPct}% OFF` : '';
      const availStatus: AvailabilityStatus =
        p.availabilityStatus || (p.isActive === false ? 'Inactive' : p.inStock ? 'Active' : 'Out of Stock');

      sizes.forEach((sz) => {
        const variantSku = generateSkuId(p, sz || undefined);
        const row = variantSheet.addRow({
          variantSku,
          styleCode,
          parentSku,
          id: p.id,
          name: p.name,
          color: p.color || '',
          size: sz,
          ageGroup: p.ageGroup || '',
          category: p.category,
          subcategory: p.subcategory || '',
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          discount: computedDiscount,
          availabilityStatus: availStatus,
          fabric: p.fabric || '',
          image: p.image,
          lotusUrl: p.lotusUrl || `${STORE_CATALOG_PATH}#product/${p.id}`,
        });

        row.height = 22;
        const isEven = rowIndex % 2 === 0;
        row.eachCell((cell, colNumber) => {
          cell.font = { name: 'Calibri', size: 10 };
          cell.alignment = { vertical: 'middle' };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isEven ? 'FFFFFFFF' : 'FFF0FDF4' } };
          cell.border = {
            bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
            right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          };
          if ([11, 12].includes(colNumber)) {
            cell.numFmt = '₹#,##0';
            cell.alignment = { vertical: 'middle', horizontal: 'right' };
          } else if ([1, 2, 3, 4, 6, 7, 8, 9, 13, 14].includes(colNumber)) {
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
          }
        });
        rowIndex++;
      });
    });

    variantSheet.autoFilter = `A1:${colNumberToLetter(variantSheet.columnCount)}${Math.max(2, rowIndex + 1)}`;
  }

  // ── SHEET 3: Categories Summary ──
  if (exportType === 'all') {
    const catSheet = workbook.addWorksheet('Categories', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    });
    catSheet.columns = [
      { header: 'Category ID', key: 'categoryId', width: 22 },
      { header: 'Category Name', key: 'categoryName', width: 26 },
      { header: 'Subcategories', key: 'subcategories', width: 52 },
      { header: 'Total Products', key: 'totalProducts', width: 16 },
      { header: 'Active Products', key: 'activeProducts', width: 16 },
      { header: 'Featured Count', key: 'featuredCount', width: 16 },
      { header: 'Min Price', key: 'minPrice', width: 14 },
      { header: 'Max Price', key: 'maxPrice', width: 14 },
    ];
    const ch = catSheet.getRow(1);
    ch.height = 30;
    ch.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF312E81' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    const catStats = new Map<string, Product[]>();
    products.forEach((p) => {
      const c = p.category || 'uncategorized';
      if (!catStats.has(c)) catStats.set(c, []);
      catStats.get(c)!.push(p);
    });

    Array.from(catStats.entries()).forEach(([catId, items], idx) => {
      const subs = Array.from(new Set(items.map((i) => (i.subcategory || '').trim()).filter(Boolean)));
      const activeCount = items.filter((i) => i.isActive !== false && i.availabilityStatus !== 'Inactive').length;
      const featuredCount = items.filter((i) => i.isFeatured).length;
      const prices = items.map((i) => i.price);

      const row = catSheet.addRow({
        categoryId: catId,
        categoryName: formatCategoryDisplayName(catId),
        subcategories: subs.join(' ; '),
        totalProducts: items.length,
        activeProducts: activeCount,
        featuredCount,
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
      });
      row.height = 24;
      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Calibri', size: 10 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFFFFFFF' : 'FFF5F3FF' } };
        if ([7, 8].includes(colNumber)) {
          cell.numFmt = '₹#,##0';
          cell.alignment = { vertical: 'middle', horizontal: 'right' };
        } else if ([1, 4, 5, 6].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        }
      });
    });

    catSheet.autoFilter = `A1:H${Math.max(2, catStats.size + 1)}`;

    // ── SHEET 4: Product Images ──
    const imgSheet = workbook.addWorksheet('Product Images', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    });
    imgSheet.columns = [
      { header: 'Product ID', key: 'id', width: 18 },
      { header: 'SKU', key: 'skuId', width: 24 },
      { header: 'Product Name', key: 'name', width: 44 },
      { header: 'Image Order', key: 'imageOrder', width: 14 },
      { header: 'Image Role', key: 'role', width: 16 },
      { header: 'Image Path', key: 'url', width: 48 },
    ];
    const ih = imgSheet.getRow(1);
    ih.height = 30;
    ih.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C2D12' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });

    let imgRowCount = 0;
    products.forEach((p) => {
      const sku = generateSkuId(p);
      const urls = Array.from(new Set([p.image, ...(p.gallery || [])].filter(Boolean)));
      urls.forEach((url, orderIdx) => {
        const row = imgSheet.addRow({
          id: p.id,
          skuId: sku,
          name: p.name,
          imageOrder: orderIdx + 1,
          role: orderIdx === 0 ? 'Main' : 'Gallery',
          url,
        });
        row.height = 22;
        row.eachCell((cell, colNumber) => {
          cell.font = { name: 'Calibri', size: 10 };
          if ([1, 2, 4, 5].includes(colNumber)) cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });
        imgRowCount++;
      });
    });

    imgSheet.autoFilter = `A1:F${Math.max(2, imgRowCount + 1)}`;
  }

  return workbook;
}

export async function downloadProductsAsExcel(
  products: Product[],
  filename = 'killus_fashion_products.xlsx',
  exportType: 'all' | 'catalog' | 'variants' = 'all'
): Promise<void> {
  const workbook = await buildExcelWorkbook(products, exportType);
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a Blank Excel Template with all 20+ formatted headers & sample rows.
 */
export async function downloadBlankTemplateExcel(
  filename = 'killus_fashion_blank_template.xlsx'
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.created = new Date();
  const todayIso = new Date().toISOString().split('T')[0];

  const catalogSheet = workbook.addWorksheet('Killus Catalog Template', {
    views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
  });

  catalogSheet.columns = [
    { header: 'Product ID *', key: 'id', width: 18 },
    { header: 'Style Code', key: 'styleCode', width: 20 },
    { header: 'SKU', key: 'skuId', width: 24 },
    { header: 'Product Name *', key: 'name', width: 46 },
    { header: 'Brand', key: 'brand', width: 18 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Subcategory', key: 'subcategory', width: 26 },
    { header: 'Product Description', key: 'description', width: 52 },
    { header: 'Main Image Path *', key: 'image', width: 42 },
    { header: 'Additional Image Paths', key: 'additionalImages', width: 48 },
    { header: 'Product Gallery Paths', key: 'gallery', width: 52 },
    { header: 'Original Price', key: 'originalPrice', width: 16 },
    { header: 'Selling Price *', key: 'price', width: 16 },
    { header: 'Discount Percentage', key: 'discount', width: 20 },
    { header: 'Available Sizes', key: 'sizes', width: 32 },
    { header: 'Available Colors', key: 'color', width: 22 },
    { header: 'Product Details URL', key: 'lotusUrl', width: 42 },
    { header: 'Availability Status', key: 'availabilityStatus', width: 20 },
    { header: 'Featured Product', key: 'isFeatured', width: 17 },
    { header: 'Display Order', key: 'displayOrder', width: 15 },
    { header: 'Created Date', key: 'createdDate', width: 15 },
    { header: 'Last Updated Date', key: 'lastUpdatedDate', width: 18 },
    { header: 'Fabric', key: 'fabric', width: 24 },
    { header: 'Age Group', key: 'ageGroup', width: 16 },
    { header: 'Occasion', key: 'occasion', width: 22 },
  ];

  const cHeaderRow = catalogSheet.getRow(1);
  cHeaderRow.height = 34;
  cHeaderRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF120E24' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = { bottom: { style: 'medium', color: { argb: 'FFE11D48' } } };
  });

  const sampleRows = [
    {
      id: 'lotus-1001',
      styleCode: 'KF-STYLE-1001',
      skuId: 'KF-1001-BLA',
      name: 'Boys Mandarin Collar Cotton Casual Shirt (Sample)',
      brand: 'KILLUS FASHION',
      category: 'boys-clothing',
      subcategory: "Boys' Mandarin Collar Sets",
      description: 'Ultra-soft combed cotton shirt tailored for kids with modern mandarin collar.',
      image: '/assets/products/kf-3618382-bla-bei/main.jpg',
      additionalImages: '/assets/products/kf-3618382-bla-bei/gallery-2.jpg ; /assets/products/kf-3618382-bla-bei/gallery-3.jpg',
      gallery: '/assets/products/kf-3618382-bla-bei/main.jpg ; /assets/products/kf-3618382-bla-bei/gallery-2.jpg ; /assets/products/kf-3618382-bla-bei/gallery-3.jpg',
      originalPrice: 599,
      price: 299,
      discount: '50% OFF',
      sizes: '2-3Y, 3-4Y, 4-5Y, 5-6Y',
      color: 'Black & Beige',
      lotusUrl: '/Brands/killus-fashion#product/lotus-1001',
      availabilityStatus: 'Active',
      isFeatured: 'TRUE',
      displayOrder: 1,
      createdDate: todayIso,
      lastUpdatedDate: todayIso,
      fabric: '100% Combed Cotton',
      ageGroup: '2–8 Years',
      occasion: 'Casual / Party Wear',
    },
    {
      id: 'lotus-1002',
      styleCode: 'KF-STYLE-1002',
      skuId: 'KF-1002-PIN',
      name: 'Girls Floral Print Rayon Co-Ord Set (Sample)',
      brand: 'KILLUS FASHION',
      category: 'girls-coord',
      subcategory: "Girls' Floral Co-Ords",
      description: 'Elegant two-piece coordinated set with top and bottom elasticated skirt.',
      image: '/assets/products/kf-3638343-pin-flo/main.jpg',
      additionalImages: '/assets/products/kf-3638343-pin-flo/gallery-2.jpg',
      gallery: '/assets/products/kf-3638343-pin-flo/main.jpg ; /assets/products/kf-3638343-pin-flo/gallery-2.jpg',
      originalPrice: 799,
      price: 399,
      discount: '50% OFF',
      sizes: '3-4Y, 4-5Y, 5-6Y, 6-7Y',
      color: 'Pink',
      lotusUrl: '/Brands/killus-fashion#product/lotus-1002',
      availabilityStatus: 'Active',
      isFeatured: 'FALSE',
      displayOrder: 2,
      createdDate: todayIso,
      lastUpdatedDate: todayIso,
      fabric: 'Rayon Viscose Blend',
      ageGroup: '3–9 Years',
      occasion: 'Party / Festive',
    },
  ];

  sampleRows.forEach((p, idx) => {
    const row = catalogSheet.addRow(p);
    row.height = 24;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, italic: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx === 0 ? 'FFFFFBEB' : 'FFFDF2F8' } };
      if ([12, 13].includes(colNumber)) cell.numFmt = '₹#,##0';
    });
  });

  for (let i = 0; i < 15; i++) catalogSheet.addRow({});
  catalogSheet.autoFilter = 'A1:Y18';

  const guideSheet = workbook.addWorksheet('Instructions & Schema');
  guideSheet.columns = [
    { header: 'Field / Column', key: 'field', width: 26 },
    { header: 'Required?', key: 'required', width: 16 },
    { header: 'Rules & Format Guidance', key: 'guidance', width: 65 },
    { header: 'Example Value', key: 'example', width: 35 },
  ];
  guideSheet.getRow(1).eachCell((c) => {
    c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
  });
  [
    { field: 'Product ID / SKU', required: 'YES', guidance: 'Matched cleanly during re-import to prevent duplicates.', example: 'lotus-3618382 / KF-3618382-BLA' },
    { field: 'Availability Status', required: 'NO', guidance: 'Use Active, Out of Stock, Inactive (hides from store), or Deleted (removes product).', example: 'Active / Inactive / Deleted' },
    { field: 'Display Order', required: 'NO', guidance: 'Numeric sort position (1 renders first on Featured sort).', example: '1' },
    { field: 'Selling Price / Original Price', required: 'YES', guidance: 'Numbers in INR (auto-formatted as ₹#,##0).', example: '280' },
    { field: 'Available Sizes', required: 'NO', guidance: 'Comma-separated sizes.', example: '2-3Y, 3-4Y, 4-5Y' },
  ].forEach((g) => guideSheet.addRow(g));

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Saves imported products to LocalStorage.
 */
export function saveExcelProductsToStorage(products: Product[], filename?: string): void {
  try {
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(products));
    const meta: ExcelMetadata = {
      isManaged: true,
      isCustomUpload: true,
      totalProducts: products.length,
      lastImportDate: new Date().toISOString(),
      filename: filename || 'killus_fashion_products.xlsx',
      version: '3.0',
    };
    localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
  }
}

/**
 * Loads stored Excel-imported products ONLY when user explicitly uploaded a custom Excel file.
 */
export function loadStoredExcelProducts(): { products: Product[]; meta: ExcelMetadata } | null {
  try {
    const rawData = localStorage.getItem(STORAGE_DATA_KEY);
    const rawMeta = localStorage.getItem(STORAGE_META_KEY);
    if (rawData && rawMeta) {
      const parsedData = JSON.parse(rawData);
      const parsedMeta = JSON.parse(rawMeta);
      if (parsedMeta?.isCustomUpload && Array.isArray(parsedData) && parsedData.length > 0) {
        const sanitized = parsedData.map((item: Product) => sanitizeProduct(item));
        return { products: sanitized, meta: parsedMeta };
      }
    }
  } catch (err) {
    console.warn('LocalStorage read failed:', err);
  }
  return null;
}

/**
 * Loads and parses the live local Excel workbook (`/data/killus_fashion_products.xlsx`)
 * across all 4 worksheets (Catalog, Variants, Categories, Product Images).
 */
export async function loadCatalogWorkbookFromPublicExcel(): Promise<{
  products: Product[];
  categories: ExcelCategoryInfo[];
} | null> {
  try {
    const response = await fetch(`/data/killus_fashion_products.xlsx?v=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    const parsed = await parseAndValidateExcel(buffer, 'killus_fashion_products.xlsx');
    if (parsed.validCount > 0 && parsed.products.length > 0) {
      const sorted = parsed.products
        .map((p) => sanitizeProduct(p))
        .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
      return {
        products: sorted,
        categories: parsed.categories || deriveExcelCategories(sorted),
      };
    }
  } catch (err) {
    console.warn('Public Excel sheet read fallback:', err);
  }
  return null;
}

export async function loadCatalogFromPublicExcel(): Promise<Product[] | null> {
  const res = await loadCatalogWorkbookFromPublicExcel();
  return res ? res.products : null;
}

/**
 * Clears stored Excel products and restores default catalog.
 */
export function resetExcelProductsStorage(): void {
  try {
    localStorage.removeItem(STORAGE_DATA_KEY);
    localStorage.removeItem(STORAGE_META_KEY);
  } catch (err) {
    console.warn('LocalStorage clear failed:', err);
  }
}
