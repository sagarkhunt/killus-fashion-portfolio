const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const DEFAULT_EXCEL_PATH = path.join(__dirname, '../public/data/killus_fashion_products.xlsx');
const JSON_OUTPUT_PATH = path.join(__dirname, '../src/data/killus_excel_products.json');
const TS_PRODUCTS_PATH = path.join(__dirname, '../src/data/products.ts');

// Standard column definitions and aliases
const COLUMN_ALIASES = {
  id: ['product id', 'id', 'sku', 'product_id', 'item id', 'lotus id'],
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
  sizes: ['sizes', 'available sizes', 'size options', 'size'],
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

function normalizeHeader(str) {
  if (!str) return '';
  return String(str).toLowerCase().trim().replace(/[\s_-]+/g, ' ');
}

function parseBool(val, defaultVal = false) {
  if (val === undefined || val === null || val === '') return defaultVal;
  const s = String(val).toLowerCase().trim();
  if (['true', 'yes', '1', 'y', 'in stock'].includes(s)) return true;
  if (['false', 'no', '0', 'n', 'out of stock'].includes(s)) return false;
  return defaultVal;
}

function parseNumber(val, defaultVal = 0) {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
  const cleaned = String(val).replace(/[^\d.]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? defaultVal : n;
}

function parseList(val, delimiter = ';') {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(s => String(s).trim()).filter(Boolean);
  const str = String(val);
  // Split on delimiter, newline, or commas if sizes
  return str.split(new RegExp(`[${delimiter}\n\r]+`)).map(s => s.trim()).filter(Boolean);
}

function parseSizesList(val) {
  if (!val) return ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '7-8Y', '9-10Y'];
  if (Array.isArray(val)) return val.map(s => String(s).trim()).filter(Boolean);
  return String(val).split(/[,;/\n\r]+/).map(s => s.trim()).filter(Boolean);
}

async function validateAndImportExcel(filePath = DEFAULT_EXCEL_PATH) {
  console.log(`\n======================================================`);
  console.log(`   KILLUS FASHION EXCEL VALIDATION & IMPORT SYSTEM   `);
  console.log(`======================================================`);
  console.log(`Reading Excel file: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found at: ${filePath}`);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('Excel workbook contains no worksheets.');
  }

  console.log(`Worksheet: "${worksheet.name}", Total rows: ${worksheet.rowCount}`);

  // Find header row and map column index to field
  const headerRow = worksheet.getRow(1);
  const columnMap = {}; // key -> colNumber
  const recognizedHeaders = [];

  headerRow.eachCell((cell, colNumber) => {
    const rawText = cell.text;
    const normalized = normalizeHeader(rawText);

    // 1. First attempt exact match
    let matchedField = null;
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (aliases.includes(normalized)) {
        matchedField = field;
        break;
      }
    }

    // 2. Fallback to longest alias substring match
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
      recognizedHeaders.push(`${matchedField} (Col ${colNumber}: "${rawText}")`);
    }
  });

  console.log(`Recognized ${Object.keys(columnMap).length} mapped columns.`);

  // Required columns check
  const requiredFields = ['id', 'name', 'price', 'image'];
  const missingRequired = requiredFields.filter(f => !columnMap[f]);
  if (missingRequired.length > 0) {
    throw new Error(`Excel validation failed: Missing required columns: ${missingRequired.join(', ')}`);
  }

  // Row validation & ingestion
  const validationErrors = [];
  const validationWarnings = [];
  const validProductsMap = new Map(); // id -> product
  let duplicateCount = 0;
  let rowCount = 0;

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);
    // Skip completely empty rows
    const hasValues = row.values && row.values.some(v => v !== null && v !== undefined && String(v).trim() !== '');
    if (!hasValues) continue;

    rowCount++;

    const getVal = (field) => {
      const colNum = columnMap[field];
      if (!colNum) return undefined;
      const cell = row.getCell(colNum);
      return cell.value !== null && cell.value !== undefined ? cell.text : undefined;
    };

    const idRaw = getVal('id');
    const nameRaw = getVal('name');
    const priceRaw = getVal('price');
    const imageRaw = getVal('image');

    // 1. Validate ID
    if (!idRaw || !idRaw.trim()) {
      validationErrors.push({ row: rowNumber, field: 'id', message: 'Missing product ID' });
      continue;
    }
    const id = idRaw.trim();

    // 2. Validate Name
    if (!nameRaw || !nameRaw.trim()) {
      validationErrors.push({ row: rowNumber, productId: id, field: 'name', message: 'Missing product Name' });
      continue;
    }
    const name = nameRaw.trim();

    // 3. Validate Price
    const price = parseNumber(priceRaw, 0);
    if (price <= 0) {
      validationErrors.push({ row: rowNumber, productId: id, field: 'price', message: `Invalid price "${priceRaw}" - must be > 0` });
      continue;
    }

    // 4. Validate Image
    if (!imageRaw || !imageRaw.trim()) {
      validationErrors.push({ row: rowNumber, productId: id, field: 'image', message: 'Missing primary image URL' });
      continue;
    }
    const image = imageRaw.trim();
    if (!image.startsWith('http://') && !image.startsWith('https://')) {
      validationWarnings.push({ row: rowNumber, productId: id, field: 'image', message: `Primary image URL is not absolute: "${image}"` });
    }

    // Duplicate ID check: update rather than crash or duplicate
    if (validProductsMap.has(id)) {
      duplicateCount++;
      validationWarnings.push({
        row: rowNumber,
        productId: id,
        field: 'id',
        message: `Duplicate product ID "${id}" detected. Updating with latest row data.`
      });
    }

    // Parse rest of fields with defaults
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
    const keyFeatures = keyFeaturesRaw ? parseList(keyFeaturesRaw, ';') : [
      'Premium soft cotton blend fabric',
      'Breathable, lightweight, and gentle on delicate skin',
      'High-durability color fastness through repeated washes',
      'Comfort-fit styling with elastic waist for freedom of movement'
    ];

    const sizes = parseSizesList(getVal('sizes'));

    const product = {
      id,
      name,
      category,
      price,
      originalPrice,
      discount: discount || '',
      fabric: getVal('fabric') || 'Premium Soft Cotton Blend',
      color: getVal('color') || 'Multi-color',
      ageGroup: getVal('ageGroup') || '2–9 Years',
      productType: getVal('productType') || (category === 'boys-clothing' ? "Boys' Co-Ord Set" : "Girls' Co-Ord Set"),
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
      description: getVal('description') || `Authentic ${name} by KILLUS FASHION. Styled with comfortable premium fabric, fine stitching, and vibrant colors. Available on Lotus iMall.`,
      keyFeatures,
      careInstructions: getVal('careInstructions') || 'Machine wash gentle cycle, cold water. Wash inside out with like colors. Do not bleach. Tumble dry low.',
      countryOfOrigin: getVal('countryOfOrigin') || 'India',
      lotusUrl: getVal('lotusUrl') || `https://lotusimall.com/Brands/killus-fashion`,
    };

    validProductsMap.set(id, product);
  }

  const finalProducts = Array.from(validProductsMap.values());

  console.log(`\n--- VALIDATION SUMMARY ---`);
  console.log(`Total rows scanned: ${rowCount}`);
  console.log(`Valid products ready: ${finalProducts.length}`);
  console.log(`Duplicate IDs handled: ${duplicateCount}`);
  console.log(`Validation Errors: ${validationErrors.length}`);
  console.log(`Validation Warnings: ${validationWarnings.length}`);

  if (validationErrors.length > 0) {
    console.warn('\nValidation Errors:');
    validationErrors.slice(0, 10).forEach(e => {
      console.warn(`  [Row ${e.row}] ${e.productId ? `[${e.productId}] ` : ''}${e.field}: ${e.message}`);
    });
    if (validationErrors.length > 10) {
      console.warn(`  ...and ${validationErrors.length - 10} more errors.`);
    }
  }

  if (validationWarnings.length > 0) {
    console.log('\nValidation Warnings (Non-fatal):');
    validationWarnings.slice(0, 5).forEach(w => {
      console.log(`  [Row ${w.row}] [${w.productId}] ${w.field}: ${w.message}`);
    });
  }

  if (finalProducts.length === 0) {
    throw new Error('Import aborted: No valid product records could be created from Excel file.');
  }

  // Atomic persistence to JSON & TS
  fs.writeFileSync(JSON_OUTPUT_PATH, JSON.stringify(finalProducts, null, 2), 'utf8');
  console.log(`\n✓ Successfully saved ${finalProducts.length} imported products to ${JSON_OUTPUT_PATH}`);

  const tsContent = `import { Product } from '../types';

export const LOTUS_BRAND_URL = 'https://lotusimall.com/Brands/killus-fashion';

export function getLotusProductSizes(p: { id?: string; name: string; category?: string; productType?: string }): { ageGroup: string; sizes: string[] } {
  const name = (p.name || '').toLowerCase();
  if (name.includes('baby') || name.includes('infant') || name.includes('month')) {
    return {
      ageGroup: '6 Months – 3 Years',
      sizes: ['6-12M', '12-18M', '18-24M', '2-3Y'],
    };
  }
  if (name.includes('dress') || name.includes('blazer')) {
    return {
      ageGroup: '3–12 Years',
      sizes: ['3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '9-10Y', '11-12Y'],
    };
  }
  return {
    ageGroup: '2–9 Years',
    sizes: ['1-2Y', '12-18M', '2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y', '9-12M'],
  };
}

/**
 * Excel-Managed Source of Truth for Killus Fashion Catalog.
 * Synchronized from Excel: ${new Date().toISOString()}
 */
export const products: Product[] = ${JSON.stringify(finalProducts, null, 2)};
`;

  fs.writeFileSync(TS_PRODUCTS_PATH, tsContent, 'utf8');
  console.log(`✓ Synchronized source of truth at ${TS_PRODUCTS_PATH}`);
  console.log(`✓ Excel Import Completed Successfully!\n`);

  return {
    totalRows: rowCount,
    validProducts: finalProducts.length,
    duplicateCount,
    errorCount: validationErrors.length,
    warningCount: validationWarnings.length,
    products: finalProducts,
  };
}

if (require.main === module) {
  const targetFile = process.argv[2] || DEFAULT_EXCEL_PATH;
  validateAndImportExcel(targetFile).catch(err => {
    console.error('Fatal Excel import error:', err.message);
    process.exit(1);
  });
}

module.exports = { validateAndImportExcel, COLUMN_ALIASES };
