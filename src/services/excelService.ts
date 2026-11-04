import ExcelJS from 'exceljs';
import { Product } from '../types';
import { LOTUS_BRAND_URL } from '../data/products';

export interface ExcelValidationIssue {
  row: number;
  productId?: string;
  field: string;
  type: 'error' | 'warning';
  message: string;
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
  filename?: string;
}

export interface ExcelMetadata {
  isManaged: boolean;
  totalProducts: number;
  lastImportDate: string | null;
  filename: string | null;
  version: string;
}

const STORAGE_DATA_KEY = 'killus_excel_products_data_v2';
const STORAGE_META_KEY = 'killus_excel_products_meta_v2';

// Comprehensive column name aliases for user-friendly Excel matching
export const COLUMN_ALIASES: Record<string, string[]> = {
  styleCode: ['style code', 'stylecode', 'style_code', 'style', 'style no', 'style number', 'design code', 'parent style'],
  skuId: ['sku id', 'skuid', 'sku_id', 'sku', 'item sku', 'variant sku', 'variant sku id', 'barcode', 'item code'],
  id: ['product id', 'id', 'product_id', 'item id', 'lotus id'],
  name: ['product name', 'name', 'title', 'product_name', 'item name'],
  category: ['category', 'product category', 'dept'],
  productType: ['product type', 'producttype', 'type', 'item type'],
  price: ['current price (inr)', 'price', 'current price', 'sale price', 'selling price', 'mrp selling'],
  originalPrice: ['original price (inr)', 'original price', 'mrp', 'old price', 'regular price'],
  discount: ['discount', 'discount %', 'off', 'offer'],
  fabric: ['fabric', 'material', 'cloth material'],
  color: ['color', 'colour', 'shade'],
  ageGroup: ['age group', 'age', 'target age', 'age range'],
  occasion: ['occasion', 'wear occasion', 'usage'],
  sizes: ['sizes', 'available sizes', 'size options', 'sizes list'],
  size: ['size', 'single size', 'variant size', 'item size'],
  inStock: ['in stock', 'instock', 'stock status', 'availability'],
  isFeatured: ['is featured', 'featured', 'is_featured'],
  isBestSeller: ['is best seller', 'best seller', 'bestseller', 'top seller'],
  isNew: ['is new', 'new', 'is_new', 'new arrival'],
  rating: ['rating', 'stars', 'product rating'],
  reviewsCount: ['reviews count', 'reviews', 'review count', 'ratings count'],
  image: ['primary image url', 'image', 'main image', 'image url', 'primary image', 'photo url'],
  gallery: ['gallery image urls (semicolon separated)', 'gallery', 'gallery images', 'photos', 'extra images', 'poses'],
  description: ['description', 'product description', 'details', 'about'],
  keyFeatures: ['key features (semicolon separated)', 'key features', 'features', 'highlights', 'bullet points'],
  careInstructions: ['care instructions', 'care', 'washing instructions'],
  countryOfOrigin: ['country of origin', 'origin', 'made in'],
  lotusUrl: ['canonical lotus url', 'lotus url', 'product url', 'canonical url', 'source url', 'url'],
};

/**
 * Generates or formats a Style Code for Killus Fashion apparel.
 * Format: "KF-STYLE-{number}" e.g. "KF-STYLE-3618382"
 */
export function generateStyleCode(p: { id?: string; styleCode?: string; name?: string }): string {
  if (p.styleCode && p.styleCode.trim()) return p.styleCode.trim().toUpperCase();
  const rawId = p.id || '';
  const numId = rawId.replace(/[^0-9]/g, '');
  if (numId) return `KF-STYLE-${numId}`;
  return `KF-STYLE-${rawId.replace(/^lotus-|^kf-/, '').toUpperCase() || '001'}`;
}

/**
 * Generates or formats an SKU ID for a product color or specific size variant.
 * Color-level: "KF-{number}-{color}" e.g. "KF-3618382-BLA-BEI"
 * Size-level:  "KF-{number}-{color}-{size}" e.g. "KF-3618382-BLA-BEI-9-12M"
 */
export function generateSkuId(
  p: { id?: string; skuId?: string; color?: string; name?: string },
  size?: string
): string {
  if (!size && p.skuId && p.skuId.trim()) return p.skuId.trim().toUpperCase();

  const rawId = p.id || '';
  const numId = rawId.replace(/[^0-9]/g, '') || rawId.replace(/^lotus-|^kf-/, '').toUpperCase() || 'ITEM';

  // Clean color code (e.g. "Black & Beige" -> "BLA-BEI", "White" -> "WHI")
  const colorStr = (p.color || '').trim();
  let colorCode = 'CLR';
  if (colorStr) {
    const parts = colorStr
      .split(/[&/+,]+/)
      .map((s) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 3));
    colorCode = parts.filter(Boolean).join('-') || colorStr.substring(0, 3).toUpperCase();
  }

  const baseSku = `KF-${numId}-${colorCode}`;
  if (size && size.trim()) {
    const cleanSize = size.trim().toUpperCase().replace(/\s+/g, '');
    return `${baseSku}-${cleanSize}`;
  }
  return baseSku;
}

function normalizeHeader(str: string): string {
  if (!str) return '';
  return String(str).toLowerCase().trim().replace(/[\s_-]+/g, ' ');
}

function parseBool(val: any, defaultVal = false): boolean {
  if (val === undefined || val === null || val === '') return defaultVal;
  const s = String(val).toLowerCase().trim();
  if (['true', 'yes', '1', 'y', 'in stock'].includes(s)) return true;
  if (['false', 'no', '0', 'n', 'out of stock'].includes(s)) return false;
  return defaultVal;
}

function parseNumber(val: any, defaultVal = 0): number {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
  const cleaned = String(val).replace(/[^\d.]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? defaultVal : n;
}

function parseList(val: any, delimiter = ';'): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  const str = String(val);
  return str.split(new RegExp(`[${delimiter}\n\r]+`)).map((s) => s.trim()).filter(Boolean);
}

function parseSizesList(val: any): string[] {
  if (!val) return ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '7-8Y', '9-10Y'];
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  return String(val).split(/[,;/\n\r]+/).map((s) => s.trim()).filter(Boolean);
}

/**
 * Validates and parses an Excel file (File or ArrayBuffer) in the browser.
 */
export async function parseAndValidateExcel(
  fileOrBuffer: File | ArrayBuffer,
  filename = 'catalog.xlsx'
): Promise<ExcelImportResult> {
  const issues: ExcelValidationIssue[] = [];
  const validProductsMap = new Map<string, Product>();
  let duplicateCount = 0;
  let totalRows = 0;

  try {
    const workbook = new ExcelJS.Workbook();
    let buffer: ArrayBuffer;

    if (fileOrBuffer instanceof File) {
      buffer = await fileOrBuffer.arrayBuffer();
    } else {
      buffer = fileOrBuffer;
    }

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

    // Map headers
    const headerRow = worksheet.getRow(1);
    const columnMap: Record<string, number> = {};

    headerRow.eachCell((cell, colNumber) => {
      const rawText = cell.text;
      const normalized = normalizeHeader(rawText);

      // 1. Exact match
      let matchedField: string | null = null;
      for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
        if (aliases.includes(normalized)) {
          matchedField = field;
          break;
        }
      }

      // 2. Substring fallback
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

    // Required headers validation
    const requiredFields = ['id', 'name', 'price', 'image'];
    const missingFields = requiredFields.filter((f) => !columnMap[f]);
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
          message: `Required column missing from Excel header: "${f.toUpperCase()}"`,
        })),
        products: [],
        filename,
      };
    }

    // Row-by-row validation & ingestion
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);
      const hasValues = row.values && (row.values as any[]).some((v) => v !== null && v !== undefined && String(v).trim() !== '');
      if (!hasValues) continue;

      totalRows++;

      const getVal = (field: string): string | undefined => {
        const colNum = columnMap[field];
        if (!colNum) return undefined;
        const cell = row.getCell(colNum);
        return cell.value !== null && cell.value !== undefined ? cell.text : undefined;
      };

      const idRaw = getVal('id');
      const nameRaw = getVal('name');
      const priceRaw = getVal('price');
      const imageRaw = getVal('image');

      // 1. ID Check
      if (!idRaw || !idRaw.trim()) {
        issues.push({ row: rowNumber, field: 'id', type: 'error', message: 'Missing product ID / SKU' });
        continue;
      }
      const id = idRaw.trim();

      // 2. Name Check
      if (!nameRaw || !nameRaw.trim()) {
        issues.push({ row: rowNumber, productId: id, field: 'name', type: 'error', message: 'Missing product name' });
        continue;
      }
      const name = nameRaw.trim();

      // 3. Price Check
      const price = parseNumber(priceRaw, 0);
      if (price <= 0) {
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'price',
          type: 'error',
          message: `Invalid price "${priceRaw}" - must be a positive number`,
        });
        continue;
      }

      // 4. Image Check
      if (!imageRaw || !imageRaw.trim()) {
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'image',
          type: 'error',
          message: 'Missing primary image URL',
        });
        continue;
      }
      const image = imageRaw.trim();
      if (!image.startsWith('http://') && !image.startsWith('https://')) {
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'image',
          type: 'warning',
          message: `Primary image URL is not absolute: "${image}"`,
        });
      }

      // 5. Duplicate Check & Size Merge (handles size-wise variant rows gracefully)
      const existingProduct = validProductsMap.get(id);
      if (existingProduct) {
        duplicateCount++;
        // If this row contains a specific size (e.g. from a size-wise exported sheet), merge it
        if (!existingProduct.sizes) existingProduct.sizes = [];
        const extraSizes = parseSizesList(getVal('sizes') || getVal('size'));
        extraSizes.forEach((sz) => {
          if (sz && !existingProduct.sizes!.includes(sz)) {
            existingProduct.sizes!.push(sz);
          }
        });
        if (!existingProduct.styleCode && getVal('styleCode')) {
          existingProduct.styleCode = getVal('styleCode');
        }
        if (!existingProduct.skuId && getVal('skuId')) {
          existingProduct.skuId = getVal('skuId');
        }
        issues.push({
          row: rowNumber,
          productId: id,
          field: 'id',
          type: 'warning',
          message: `Duplicate product ID "${id}" detected. Merged sizes and updated variant attributes.`,
        });
        continue;
      }

      // Populate product object with Style Code and SKU ID
      const originalPrice = parseNumber(getVal('originalPrice'), price);
      const categoryRaw = (getVal('category') || 'girls-coord').toLowerCase().trim();
      let category = categoryRaw;
      if (categoryRaw.includes('boy')) category = 'boys-clothing';
      else if (categoryRaw.includes('dress')) category = 'girls-dresses';
      else category = 'girls-coord';

      let discount = getVal('discount');
      if (!discount && originalPrice > price) {
        discount = `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF`;
      }

      const galleryRaw = getVal('gallery');
      let gallery = parseList(galleryRaw, ';');
      if (gallery.length === 0) gallery = [image];
      else if (!gallery.includes(image)) gallery.unshift(image);

      const keyFeaturesRaw = getVal('keyFeatures');
      const keyFeatures = keyFeaturesRaw
        ? parseList(keyFeaturesRaw, ';')
        : [
            'Premium soft cotton blend fabric',
            'Skin-friendly and breathable for all-day comfort',
            'Modern stylish cut with vibrant long-lasting prints',
            'Durable reinforced stitching for active kids',
          ];

      const sizes = parseSizesList(getVal('sizes') || getVal('size'));
      const color = getVal('color') || 'Multi-color';
      const styleCode = getVal('styleCode') || generateStyleCode({ id, name });
      const skuId = getVal('skuId') || generateSkuId({ id, color, name });

      const product: Product = {
        id,
        styleCode,
        skuId,
        name,
        category,
        price,
        originalPrice,
        discount: discount || '',
        fabric: getVal('fabric') || 'Premium Soft Cotton Blend',
        color,
        ageGroup: getVal('ageGroup') || '2–9 Years',
        productType:
          getVal('productType') || (category === 'boys-clothing' ? "Boys' Co-Ord Set" : "Girls' Co-Ord Set"),
        occasion: getVal('occasion') || 'Casual / Party / Outing',
        sizes,
        inStock: parseBool(getVal('inStock'), true),
        isFeatured: parseBool(getVal('isFeatured'), validProductsMap.size < 8),
        isBestSeller: parseBool(getVal('isBestSeller'), validProductsMap.size % 3 === 0),
        isNew: parseBool(getVal('isNew'), validProductsMap.size < 12),
        rating: parseNumber(getVal('rating'), 4.6),
        reviewsCount: Math.round(parseNumber(getVal('reviewsCount'), 12)),
        image,
        gallery,
        description:
          getVal('description') ||
          `Authentic ${name} by KILLUS FASHION. Styled with comfortable premium fabric, fine stitching, and vibrant colors. Available on Lotus iMall.`,
        keyFeatures,
        careInstructions:
          getVal('careInstructions') ||
          'Machine wash gentle cycle, cold water. Wash inside out with like colors. Do not bleach. Tumble dry low.',
        countryOfOrigin: getVal('countryOfOrigin') || 'India',
        lotusUrl: getVal('lotusUrl') || LOTUS_BRAND_URL,
      };

      validProductsMap.set(id, product);
    }

    const finalProducts = Array.from(validProductsMap.values());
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
 * Generates an Excel workbook from products and triggers a browser download.
 */
/**
 * Generates an Excel workbook from products and triggers a browser download.
 * Generates:
 * - Sheet 1: "Killus Catalog (Color-Wise)" - Master catalog with Style Code & SKU ID + All 25 Original Columns
 * - Sheet 2: "Variants (Color & Size-Wise)" - Complete variant SKU Matrix breaking down every Size & Color
 */
export async function downloadProductsAsExcel(
  products: Product[],
  filename = 'killus_fashion_products.xlsx',
  exportType: 'all' | 'catalog' | 'variants' = 'all'
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.created = new Date();

  // ── SHEET 1: Master Catalog (Color-Wise) ──
  if (exportType === 'all' || exportType === 'catalog') {
    const worksheet = workbook.addWorksheet('Killus Catalog (Color-Wise)', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
    });

    worksheet.columns = [
      { header: 'Style Code', key: 'styleCode', width: 20 },
      { header: 'SKU ID', key: 'skuId', width: 24 },
      { header: 'Product ID', key: 'id', width: 18 },
      { header: 'Product Name', key: 'name', width: 45 },
      { header: 'Category', key: 'category', width: 18 },
      { header: 'Product Type', key: 'productType', width: 22 },
      { header: 'Current Price (INR)', key: 'price', width: 18 },
      { header: 'Original Price (INR)', key: 'originalPrice', width: 18 },
      { header: 'Discount', key: 'discount', width: 14 },
      { header: 'Fabric', key: 'fabric', width: 24 },
      { header: 'Color', key: 'color', width: 20 },
      { header: 'Age Group', key: 'ageGroup', width: 16 },
      { header: 'Occasion', key: 'occasion', width: 22 },
      { header: 'Sizes', key: 'sizes', width: 32 },
      { header: 'In Stock', key: 'inStock', width: 12 },
      { header: 'Is Featured', key: 'isFeatured', width: 14 },
      { header: 'Is Best Seller', key: 'isBestSeller', width: 14 },
      { header: 'Is New', key: 'isNew', width: 12 },
      { header: 'Rating', key: 'rating', width: 12 },
      { header: 'Reviews Count', key: 'reviewsCount', width: 14 },
      { header: 'Primary Image URL', key: 'image', width: 40 },
      { header: 'Gallery Image URLs (Semicolon Separated)', key: 'gallery', width: 45 },
      { header: 'Description', key: 'description', width: 50 },
      { header: 'Key Features (Semicolon Separated)', key: 'keyFeatures', width: 45 },
      { header: 'Care Instructions', key: 'careInstructions', width: 35 },
      { header: 'Country of Origin', key: 'countryOfOrigin', width: 18 },
      { header: 'Canonical Lotus URL', key: 'lotusUrl', width: 45 },
    ];

    // Header row styling
    const headerRow = worksheet.getRow(1);
    headerRow.height = 32;
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF120E24' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FFE11D48' } },
      };
    });

    products.forEach((p, index) => {
      const styleCode = generateStyleCode(p);
      const skuId = generateSkuId(p);
      const row = worksheet.addRow({
        styleCode,
        skuId,
        id: p.id,
        name: p.name,
        category: p.category,
        productType: p.productType,
        price: p.price,
        originalPrice: p.originalPrice || p.price,
        discount: p.discount || '',
        fabric: p.fabric,
        color: p.color,
        ageGroup: p.ageGroup,
        occasion: p.occasion,
        sizes: (p.sizes || []).join(', '),
        inStock: p.inStock ? 'TRUE' : 'FALSE',
        isFeatured: p.isFeatured ? 'TRUE' : 'FALSE',
        isBestSeller: p.isBestSeller ? 'TRUE' : 'FALSE',
        isNew: p.isNew ? 'TRUE' : 'FALSE',
        rating: p.rating || 4.6,
        reviewsCount: p.reviewsCount || 12,
        image: p.image,
        gallery: (p.gallery || []).join(' ; '),
        description: p.description,
        keyFeatures: (p.keyFeatures || []).join(' ; '),
        careInstructions: p.careInstructions || '',
        countryOfOrigin: p.countryOfOrigin || 'India',
        lotusUrl: p.lotusUrl || '',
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

        if ([1, 2, 3, 5, 6, 9, 12, 15, 16, 17, 18, 26].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        }
        if ([7, 8, 19, 20].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'right' };
        }
      });
    });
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
      { header: 'Product Type', key: 'productType', width: 22 },
      { header: 'Current Price (INR)', key: 'price', width: 18 },
      { header: 'Original Price (INR)', key: 'originalPrice', width: 18 },
      { header: 'Discount', key: 'discount', width: 14 },
      { header: 'In Stock', key: 'inStock', width: 12 },
      { header: 'Fabric', key: 'fabric', width: 24 },
      { header: 'Primary Image URL', key: 'image', width: 40 },
      { header: 'Canonical Lotus URL', key: 'lotusUrl', width: 45 },
    ];

    const vHeaderRow = variantSheet.getRow(1);
    vHeaderRow.height = 32;
    vHeaderRow.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF065F46' }, // Forest emerald theme for variant matrix
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FF10B981' } },
      };
    });

    let rowIndex = 0;
    products.forEach((p) => {
      const styleCode = generateStyleCode(p);
      const parentSku = generateSkuId(p);
      const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : ['Standard'];

      sizes.forEach((sz) => {
        const variantSku = generateSkuId(p, sz);
        const row = variantSheet.addRow({
          variantSku,
          styleCode,
          parentSku,
          id: p.id,
          name: p.name,
          color: p.color,
          size: sz,
          ageGroup: p.ageGroup,
          category: p.category,
          productType: p.productType,
          price: p.price,
          originalPrice: p.originalPrice || p.price,
          discount: p.discount || '',
          inStock: p.inStock ? 'TRUE' : 'FALSE',
          fabric: p.fabric,
          image: p.image,
          lotusUrl: p.lotusUrl || '',
        });

        row.height = 22;
        const isEven = rowIndex % 2 === 0;
        row.eachCell((cell, colNumber) => {
          cell.font = { name: 'Calibri', size: 10 };
          cell.alignment = { vertical: 'middle' };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: isEven ? 'FFFFFFFF' : 'FFF0FDF4' },
          };
          cell.border = {
            bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
            right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          };

          if ([1, 2, 3, 4, 6, 7, 8, 9, 10, 13, 14].includes(colNumber)) {
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
          }
          if ([11, 12].includes(colNumber)) {
            cell.alignment = { vertical: 'middle', horizontal: 'right' };
          }
        });
        rowIndex++;
      });
    });
  }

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
 * Generates and downloads a Blank Excel Template with pre-formatted headers and sample rows.
 */
export async function downloadBlankTemplateExcel(
  filename = 'killus_fashion_blank_template.xlsx'
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.created = new Date();

  // ── SHEET 1: Master Catalog Template ──
  const catalogSheet = workbook.addWorksheet('Killus Catalog Template', {
    views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
  });

  catalogSheet.columns = [
    { header: 'Style Code', key: 'styleCode', width: 20 },
    { header: 'SKU ID', key: 'skuId', width: 24 },
    { header: 'Product ID *', key: 'id', width: 18 },
    { header: 'Product Name *', key: 'name', width: 45 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Product Type', key: 'productType', width: 22 },
    { header: 'Current Price (INR) *', key: 'price', width: 20 },
    { header: 'Original Price (INR)', key: 'originalPrice', width: 20 },
    { header: 'Discount', key: 'discount', width: 14 },
    { header: 'Fabric', key: 'fabric', width: 24 },
    { header: 'Color', key: 'color', width: 20 },
    { header: 'Age Group', key: 'ageGroup', width: 16 },
    { header: 'Occasion', key: 'occasion', width: 22 },
    { header: 'Sizes (Comma Separated)', key: 'sizes', width: 32 },
    { header: 'In Stock (TRUE/FALSE)', key: 'inStock', width: 20 },
    { header: 'Is Featured (TRUE/FALSE)', key: 'isFeatured', width: 22 },
    { header: 'Is Best Seller (TRUE/FALSE)', key: 'isBestSeller', width: 24 },
    { header: 'Is New (TRUE/FALSE)', key: 'isNew', width: 18 },
    { header: 'Rating (1 to 5)', key: 'rating', width: 16 },
    { header: 'Reviews Count', key: 'reviewsCount', width: 16 },
    { header: 'Primary Image URL *', key: 'image', width: 45 },
    { header: 'Gallery Image URLs (Semicolon Separated)', key: 'gallery', width: 50 },
    { header: 'Description', key: 'description', width: 50 },
    { header: 'Key Features (Semicolon Separated)', key: 'keyFeatures', width: 45 },
    { header: 'Care Instructions', key: 'careInstructions', width: 35 },
    { header: 'Country of Origin', key: 'countryOfOrigin', width: 18 },
    { header: 'Canonical Lotus URL', key: 'lotusUrl', width: 45 },
  ];

  const cHeaderRow = catalogSheet.getRow(1);
  cHeaderRow.height = 34;
  cHeaderRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF120E24' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FFE11D48' } },
      right: { style: 'thin', color: { argb: 'FF2D2252' } },
    };
  });

  const sampleProducts = [
    {
      styleCode: 'KF-STYLE-1001',
      skuId: 'KF-1001-BLA',
      id: 'lotus-1001',
      name: 'Boys Mandarin Collar Cotton Casual Shirt (Sample)',
      category: 'boys-clothing',
      productType: 'Shirts',
      price: 299,
      originalPrice: 599,
      discount: '50% OFF',
      fabric: '100% Combed Cotton',
      color: 'Black',
      ageGroup: '2-8 Years',
      occasion: 'Casual Wear',
      sizes: '2-3Y, 3-4Y, 4-5Y, 5-6Y',
      inStock: 'TRUE',
      isFeatured: 'TRUE',
      isBestSeller: 'TRUE',
      isNew: 'FALSE',
      rating: 4.8,
      reviewsCount: 35,
      image: 'https://img.lotusimall.com/Sample/shirt_front.jpg',
      gallery: 'https://img.lotusimall.com/Sample/shirt_front.jpg ; https://img.lotusimall.com/Sample/shirt_back.jpg',
      description: 'Ultra-soft combed cotton shirt tailored for kids with modern mandarin collar.',
      keyFeatures: '100% Breathable cotton ; Anti-pilling finish ; Easy machine wash',
      careInstructions: 'Machine wash cold with like colors. Do not bleach.',
      countryOfOrigin: 'India',
      lotusUrl: 'https://lotusimall.com/Products/sample-shirt',
    },
    {
      styleCode: 'KF-STYLE-1002',
      skuId: 'KF-1002-PIN',
      id: 'lotus-1002',
      name: 'Girls Floral Print Rayon Co-Ord Set (Sample)',
      category: 'girls-coord',
      productType: 'Co-Ord Sets',
      price: 399,
      originalPrice: 799,
      discount: '50% OFF',
      fabric: 'Rayon Viscose Blend',
      color: 'Pink',
      ageGroup: '3-9 Years',
      occasion: 'Party / Festive',
      sizes: '3-4Y, 4-5Y, 5-6Y, 6-7Y',
      inStock: 'TRUE',
      isFeatured: 'FALSE',
      isBestSeller: 'TRUE',
      isNew: 'TRUE',
      rating: 4.9,
      reviewsCount: 52,
      image: 'https://img.lotusimall.com/Sample/coord_front.jpg',
      gallery: 'https://img.lotusimall.com/Sample/coord_front.jpg ; https://img.lotusimall.com/Sample/coord_zoom.jpg',
      description: 'Elegant two-piece coordinated set with top and bottom elasticated trousers.',
      keyFeatures: 'Ultra soft breathable rayon ; Non-scratchy stitching ; Premium floral print',
      careInstructions: 'Gentle hand wash recommended. Warm iron inside out.',
      countryOfOrigin: 'India',
      lotusUrl: 'https://lotusimall.com/Products/sample-coord',
    },
  ];

  sampleProducts.forEach((p, idx) => {
    const row = catalogSheet.addRow(p);
    row.height = 24;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, italic: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: idx === 0 ? 'FFFFFBEB' : 'FFFDF2F8' },
      };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
      if ([1, 2, 3, 5, 6, 9, 12, 15, 16, 17, 18, 26].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }
      if ([7, 8, 19, 20].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });
  });

  // 15 empty rows for user input
  for (let i = 0; i < 15; i++) {
    const emptyRow = catalogSheet.addRow({});
    emptyRow.height = 22;
    emptyRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10 };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
      if ([1, 2, 3, 5, 6, 9, 12, 15, 16, 17, 18, 26].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }
      if ([7, 8, 19, 20].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });
  }

  // ── SHEET 2: Variants Template ──
  const variantSheet = workbook.addWorksheet('Variants (Size & Color Matrix)', {
    views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
  });

  variantSheet.columns = [
    { header: 'Variant SKU ID', key: 'variantSku', width: 28 },
    { header: 'Style Code', key: 'styleCode', width: 20 },
    { header: 'Parent SKU', key: 'parentSku', width: 22 },
    { header: 'Product ID *', key: 'id', width: 18 },
    { header: 'Product Name', key: 'name', width: 45 },
    { header: 'Color', key: 'color', width: 20 },
    { header: 'Size', key: 'size', width: 14 },
    { header: 'Age Group', key: 'ageGroup', width: 16 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Product Type', key: 'productType', width: 22 },
    { header: 'Current Price (INR)', key: 'price', width: 18 },
    { header: 'Original Price (INR)', key: 'originalPrice', width: 18 },
    { header: 'In Stock', key: 'inStock', width: 12 },
    { header: 'Fabric', key: 'fabric', width: 24 },
    { header: 'Primary Image URL', key: 'image', width: 40 },
    { header: 'Canonical Lotus URL', key: 'lotusUrl', width: 45 },
  ];

  const vHeaderRow = variantSheet.getRow(1);
  vHeaderRow.height = 34;
  vHeaderRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF065F46' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FF10B981' } },
      right: { style: 'thin', color: { argb: 'FF047857' } },
    };
  });

  const sampleVariants = [
    {
      variantSku: 'KF-1001-BLA-2-3Y',
      styleCode: 'KF-STYLE-1001',
      parentSku: 'KF-1001-BLA',
      id: 'lotus-1001',
      name: 'Boys Mandarin Collar Cotton Casual Shirt',
      color: 'Black',
      size: '2-3Y',
      ageGroup: '2-8 Years',
      category: 'boys-clothing',
      productType: 'Shirts',
      price: 299,
      originalPrice: 599,
      inStock: 'TRUE',
      fabric: '100% Combed Cotton',
      image: 'https://img.lotusimall.com/Sample/shirt_front.jpg',
      lotusUrl: 'https://lotusimall.com/Products/sample-shirt',
    },
    {
      variantSku: 'KF-1001-BLA-3-4Y',
      styleCode: 'KF-STYLE-1001',
      parentSku: 'KF-1001-BLA',
      id: 'lotus-1001',
      name: 'Boys Mandarin Collar Cotton Casual Shirt',
      color: 'Black',
      size: '3-4Y',
      ageGroup: '2-8 Years',
      category: 'boys-clothing',
      productType: 'Shirts',
      price: 299,
      originalPrice: 599,
      inStock: 'TRUE',
      fabric: '100% Combed Cotton',
      image: 'https://img.lotusimall.com/Sample/shirt_front.jpg',
      lotusUrl: 'https://lotusimall.com/Products/sample-shirt',
    },
    {
      variantSku: 'KF-1002-PIN-3-4Y',
      styleCode: 'KF-STYLE-1002',
      parentSku: 'KF-1002-PIN',
      id: 'lotus-1002',
      name: 'Girls Floral Print Rayon Co-Ord Set',
      color: 'Pink',
      size: '3-4Y',
      ageGroup: '3-9 Years',
      category: 'girls-coord',
      productType: 'Co-Ord Sets',
      price: 399,
      originalPrice: 799,
      inStock: 'TRUE',
      fabric: 'Rayon Viscose Blend',
      image: 'https://img.lotusimall.com/Sample/coord_front.jpg',
      lotusUrl: 'https://lotusimall.com/Products/sample-coord',
    },
  ];

  sampleVariants.forEach((v) => {
    const row = variantSheet.addRow(v);
    row.height = 22;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, italic: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF0FDF4' },
      };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
      if ([1, 2, 3, 4, 6, 7, 8, 9, 10, 13].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }
      if ([11, 12].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });
  });

  // ── SHEET 3: Instructions & Schema ──
  const guideSheet = workbook.addWorksheet('Instructions & Schema', {
    views: [{ state: 'normal' }],
  });

  guideSheet.columns = [
    { header: 'Field / Column', key: 'field', width: 25 },
    { header: 'Is Required?', key: 'required', width: 16 },
    { header: 'Rules & Format Guidance', key: 'guidance', width: 65 },
    { header: 'Example Value', key: 'example', width: 35 },
  ];

  const gHeader = guideSheet.getRow(1);
  gHeader.height = 30;
  gHeader.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  const guidelines = [
    { field: 'Product ID', required: 'REQUIRED (YES)', guidance: 'Stable unique ID (e.g. lotus-3618382 or your own SKU). Used to prevent duplicates.', example: 'lotus-3618382 or KF-PROD-01' },
    { field: 'Product Name', required: 'REQUIRED (YES)', guidance: 'Full display title shown on listing cards and details modal.', example: 'Boys Ribbed Mandarin Collar Shirt' },
    { field: 'Current Price (INR)', required: 'REQUIRED (YES)', guidance: 'Selling price in Indian Rupees (numbers only).', example: '299' },
    { field: 'Primary Image URL', required: 'REQUIRED (YES)', guidance: 'Direct web link (https://) to the main catalog image.', example: 'https://img.lotusimall.com/image.jpg' },
    { field: 'Style Code', required: 'OPTIONAL', guidance: 'Design / collection identifier. Auto-generated if omitted.', example: 'KF-STYLE-3618382' },
    { field: 'SKU ID', required: 'OPTIONAL', guidance: 'Unique Stock Keeping Unit. Auto-generated if omitted.', example: 'KF-3618382-BLA' },
    { field: 'Sizes', required: 'OPTIONAL', guidance: 'Comma-separated sizes (e.g. 2-3Y, 3-4Y, 4-5Y, 5-6Y).', example: '2-3Y, 3-4Y, 4-5Y, 5-6Y' },
    { field: 'Gallery Image URLs', required: 'OPTIONAL', guidance: 'Semicolon-separated URLs (url1 ; url2 ; url3) for photoshoots.', example: 'url1 ; url2 ; url3' },
    { field: 'Key Features', required: 'OPTIONAL', guidance: 'Semicolon-separated bullet points for product features.', example: '100% Cotton ; Bio-washed ; Soft touch' },
    { field: 'Category', required: 'OPTIONAL', guidance: 'Filter category: boys-clothing, girls-coord, girls-dresses, baby-wear.', example: 'boys-clothing' },
    { field: 'In Stock', required: 'OPTIONAL', guidance: 'TRUE or FALSE (default is TRUE).', example: 'TRUE' },
  ];

  guidelines.forEach((g) => {
    const row = guideSheet.addRow(g);
    row.height = 24;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10 };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };
      if (colNumber === 2) {
        cell.font = {
          name: 'Calibri',
          size: 10,
          bold: true,
          color: { argb: g.required.includes('REQUIRED') ? 'FFE11D48' : 'FF64748B' },
        };
        cell.alignment = { horizontal: 'center' };
      }
    });
  });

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
      totalProducts: products.length,
      lastImportDate: new Date().toISOString(),
      filename: filename || 'killus_fashion_products.xlsx',
      version: '1.0',
    };
    localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));
  } catch (err) {
    console.warn('LocalStorage save failed:', err);
  }
}

/**
 * Loads stored Excel-imported products from LocalStorage.
 */
export function loadStoredExcelProducts(): { products: Product[]; meta: ExcelMetadata } | null {
  try {
    const rawData = localStorage.getItem(STORAGE_DATA_KEY);
    const rawMeta = localStorage.getItem(STORAGE_META_KEY);
    if (rawData && rawMeta) {
      const parsedData = JSON.parse(rawData);
      const parsedMeta = JSON.parse(rawMeta);
      if (Array.isArray(parsedData) && parsedData.length > 0) {
        return { products: parsedData, meta: parsedMeta };
      }
    }
  } catch (err) {
    console.warn('LocalStorage read failed:', err);
  }
  return null;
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
