const fs = require('fs');
const path = require('path');
const esbuild = require('../node_modules/esbuild');

const EXCEL_PUBLIC = path.join(__dirname, '../public/data/killus_fashion_products.xlsx');
const EXCEL_SRC = path.join(__dirname, '../src/data/killus_fashion_products.xlsx');
const BLANK_PUBLIC = path.join(__dirname, '../public/data/killus_fashion_blank_template.xlsx');
const BLANK_SRC = path.join(__dirname, '../src/data/killus_fashion_blank_template.xlsx');
const JSON_PUBLIC = path.join(__dirname, '../public/data/killus_excel_products.json');
const JSON_SRC = path.join(__dirname, '../src/data/killus_excel_products.json');
const LOTUS_JSON = path.join(__dirname, '../src/data/lotus_products.json');
const GALLERIES_JSON = path.join(__dirname, '../src/data/extracted_galleries.json');
const TS_PRODUCTS = path.join(__dirname, '../src/data/products.ts');

async function loadExcelService() {
  const out = await esbuild.build({
    entryPoints: [path.join(__dirname, '../src/services/excelService.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    write: false,
  });
  const mod = { exports: {} };
  new Function('exports', 'require', 'module', out.outputFiles[0].text)(mod.exports, require, mod);
  return mod.exports;
}

async function run() {
  const { buildExcelWorkbook } = await loadExcelService();
  const products = JSON.parse(fs.readFileSync(JSON_SRC, 'utf8'));
  const galleriesMap = JSON.parse(fs.readFileSync(GALLERIES_JSON, 'utf8'));

  const updated = products.map((p) => {
    const gallery = galleriesMap[p.id] || [p.image];
    const mainImg = gallery[0] || `/assets/products/${(p.skuId || p.id).toLowerCase()}/main.jpg`;
    return {
      ...p,
      image: mainImg,
      gallery,
    };
  });

  fs.writeFileSync(JSON_SRC, JSON.stringify(updated, null, 2), 'utf8');
  fs.writeFileSync(JSON_PUBLIC, JSON.stringify(updated, null, 2), 'utf8');
  fs.writeFileSync(LOTUS_JSON, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Updated ${updated.length} products in JSON catalogs with /assets/products/<sku>/ paths`);

  // Write canonical 4-sheet Excel workbook
  const wb = await buildExcelWorkbook(updated, 'all');
  await wb.xlsx.writeFile(EXCEL_PUBLIC);
  await wb.xlsx.writeFile(EXCEL_SRC);
  console.log(`Updated Excel workbooks (${EXCEL_PUBLIC} and ${EXCEL_SRC})`);

  // Write synchronized Blank Template workbook on disk (with Main/Additional/Gallery Path columns)
  const ExcelJS = require('exceljs');
  const blankWb = new ExcelJS.Workbook();
  blankWb.creator = 'KILLUS FASHION CMS';
  const todayIso = new Date().toISOString().split('T')[0];
  const sheet = blankWb.addWorksheet('Killus Catalog Template', {
    views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }],
  });
  sheet.columns = [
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
    { header: 'Product Details URL', key: 'lotusUrl', width: 32 },
    { header: 'Availability Status', key: 'availabilityStatus', width: 20 },
    { header: 'Featured Product', key: 'isFeatured', width: 17 },
    { header: 'Display Order', key: 'displayOrder', width: 15 },
    { header: 'Created Date', key: 'createdDate', width: 15 },
    { header: 'Last Updated Date', key: 'lastUpdatedDate', width: 18 },
    { header: 'Fabric', key: 'fabric', width: 24 },
    { header: 'Age Group', key: 'ageGroup', width: 16 },
    { header: 'Occasion', key: 'occasion', width: 22 },
  ];
  sheet.getRow(1).eachCell((c) => {
    c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF120E24' } };
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });
  sheet.addRow({
    id: 'lotus-1001',
    styleCode: 'KF-STYLE-1001',
    skuId: 'KF-1001-BLA',
    name: 'Boys Mandarin Collar Cotton Shirt (Sample)',
    brand: 'KILLUS FASHION',
    category: 'boys-clothing',
    subcategory: "Boys' Mandarin Collar Sets",
    description: 'Ultra-soft cotton co-ord set.',
    image: '/assets/products/kf-3618382-bla-bei/main.jpg',
    additionalImages: '/assets/products/kf-3618382-bla-bei/gallery-2.jpg',
    gallery: '/assets/products/kf-3618382-bla-bei/main.jpg ; /assets/products/kf-3618382-bla-bei/gallery-2.jpg',
    originalPrice: 599,
    price: 299,
    discount: '50% OFF',
    sizes: '2-3Y, 3-4Y, 4-5Y, 5-6Y',
    color: 'Black & Beige',
    lotusUrl: '/product/lotus-1001',
    availabilityStatus: 'Active',
    isFeatured: 'TRUE',
    displayOrder: 1,
    createdDate: todayIso,
    lastUpdatedDate: todayIso,
    fabric: '100% Cotton',
    ageGroup: '2–8 Years',
    occasion: 'Casual Wear',
  });
  for (let i = 0; i < 15; i++) sheet.addRow({});
  sheet.autoFilter = 'A1:Y17';
  await blankWb.xlsx.writeFile(BLANK_PUBLIC);
  await blankWb.xlsx.writeFile(BLANK_SRC);
  console.log(`Updated blank templates (${BLANK_PUBLIC} and ${BLANK_SRC})`);

  const tsContent = `import { Product } from "../types";

export const LOTUS_BRAND_URL = "/Brands/killus-fashion";

export function getLotusProductSizes(p: { id?: string; name: string; category?: string; productType?: string }): { ageGroup: string; sizes: string[] } {
  const name = (p.name || "").toLowerCase();
  if (name.includes("baby") || name.includes("infant") || name.includes("month")) {
    return {
      ageGroup: "6 Months – 3 Years",
      sizes: ["6-12M", "12-18M", "18-24M", "2-3Y"],
    };
  }
  if (name.includes("dress") || name.includes("blazer")) {
    return {
      ageGroup: "3–12 Years",
      sizes: ["3-4Y", "4-5Y", "5-6Y", "6-7Y", "7-8Y", "9-10Y", "11-12Y"],
    };
  }
  return {
    ageGroup: "2–9 Years",
    sizes: ["1-2Y", "12-18M", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-7Y", "7-8Y", "8-9Y", "9-12M"],
  };
}

/**
 * Excel-Managed Source of Truth for Killus Fashion Catalog.
 * All product images reside locally in structured SKU directories (/assets/products/<sku>/).
 */
export const products: Product[] = ${JSON.stringify(updated, null, 2)};
`;
  fs.writeFileSync(TS_PRODUCTS, tsContent, 'utf8');
  console.log(`Updated ${TS_PRODUCTS}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
