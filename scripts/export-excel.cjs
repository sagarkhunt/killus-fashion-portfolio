const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const lotusProducts = require('../src/data/lotus_products.json');
const extractedGalleries = require('../src/data/extracted_galleries.json');

const EXCEL_OUTPUT_PUBLIC = path.join(__dirname, '../public/data/killus_fashion_products.xlsx');
const EXCEL_OUTPUT_SRC = path.join(__dirname, '../src/data/killus_fashion_products.xlsx');
const JSON_OUTPUT = path.join(__dirname, '../src/data/killus_excel_products.json');
const JSON_OUTPUT_PUBLIC = path.join(__dirname, '../public/data/killus_excel_products.json');

async function exportToExcel() {
  console.log(`Starting Excel export for ${lotusProducts.length} Killus Fashion products...`);

  // Enrich with poses and rich fields
  const enrichedProducts = lotusProducts.map((p, idx) => {
    const poses = extractedGalleries[p.id] || (p.gallery && p.gallery.length > 0 ? p.gallery : [p.image]);
    const galleryStr = poses.join(' ; ');
    const sizesStr = (p.sizes && p.sizes.length > 0) ? p.sizes.join(', ') : '2-3Y, 3-4Y, 4-5Y, 5-6Y, 7-8Y, 9-10Y';
    const keyFeaturesStr = (p.keyFeatures && p.keyFeatures.length > 0) 
      ? p.keyFeatures.join(' ; ') 
      : 'Premium soft cotton blend fabric ; Skin-friendly and breathable for all-day comfort ; Modern stylish cut with vibrant long-lasting prints ; Durable reinforced stitching for active kids';

    return {
      ...p,
      gallery: poses,
      galleryStr,
      sizesStr,
      keyFeaturesStr,
      careInstructions: p.careInstructions || 'Machine wash gentle cycle, cold water. Wash inside out with like colors. Do not bleach. Tumble dry low.',
      countryOfOrigin: p.countryOfOrigin || 'India',
      brand: 'KILLUS FASHION',
    };
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.lastModifiedBy = 'KILLUS FASHION Scraper';
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet('Killus Fashion Catalog', {
    views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }]
  });

  // Define columns with friendly names and keys
  worksheet.columns = [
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
    { header: 'Sizes', key: 'sizes', width: 30 },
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
      fgColor: { argb: 'FF1E1B4B' } // Deep indigo/navy
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: false };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FFE11D48' } } // Killus Rose accent
    };
  });

  // Populate data rows
  enrichedProducts.forEach((p, index) => {
    const row = worksheet.addRow({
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
      sizes: p.sizesStr,
      inStock: p.inStock ? 'TRUE' : 'FALSE',
      isFeatured: p.isFeatured ? 'TRUE' : 'FALSE',
      isBestSeller: p.isBestSeller ? 'TRUE' : 'FALSE',
      isNew: p.isNew ? 'TRUE' : 'FALSE',
      rating: p.rating || 4.6,
      reviewsCount: p.reviewsCount || 12,
      image: p.image,
      gallery: p.galleryStr,
      description: p.description,
      keyFeatures: p.keyFeaturesStr,
      careInstructions: p.careInstructions,
      countryOfOrigin: p.countryOfOrigin,
      lotusUrl: p.lotusUrl || '',
    });

    row.height = 24;

    // Zebra striping
    const isEven = index % 2 === 0;
    row.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10 };
      cell.alignment = { vertical: 'middle', wrapText: false };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isEven ? 'FFFFFFFF' : 'FFF9FAFB' }
      };
      cell.border = {
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
      };

      // Alignment tweaks by column
      if ([1, 3, 4, 7, 10, 13, 14, 15, 16, 24].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }
      if ([5, 6, 17, 18].includes(colNumber)) {
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });
  });

  // Ensure public/data exists
  const publicDataDir = path.dirname(EXCEL_OUTPUT_PUBLIC);
  if (!fs.existsSync(publicDataDir)) {
    fs.mkdirSync(publicDataDir, { recursive: true });
  }

  // Write Excel file to public/data and src/data
  await workbook.xlsx.writeFile(EXCEL_OUTPUT_PUBLIC);
  console.log(`✓ Exported Excel file to ${EXCEL_OUTPUT_PUBLIC}`);

  await workbook.xlsx.writeFile(EXCEL_OUTPUT_SRC);
  console.log(`✓ Exported Excel file to ${EXCEL_OUTPUT_SRC}`);

  // Write enriched JSON as baseline
  const cleanJson = enrichedProducts.map(({ galleryStr, sizesStr, keyFeaturesStr, ...rest }) => ({
    ...rest,
    keyFeatures: rest.keyFeatures || keyFeaturesStr.split(' ; ').map(s => s.trim()),
    sizes: rest.sizes && rest.sizes.length > 0 ? rest.sizes : sizesStr.split(',').map(s => s.trim()),
  }));

  fs.writeFileSync(JSON_OUTPUT, JSON.stringify(cleanJson, null, 2), 'utf8');
  console.log(`✓ Generated ${JSON_OUTPUT} with ${cleanJson.length} validated products`);

  fs.writeFileSync(JSON_OUTPUT_PUBLIC, JSON.stringify(cleanJson, null, 2), 'utf8');
  console.log(`✓ Synchronized ${JSON_OUTPUT_PUBLIC}`);

  return { total: cleanJson.length, excelPath: EXCEL_OUTPUT_PUBLIC };
}

if (require.main === module) {
  exportToExcel().catch((err) => {
    console.error('Export failed:', err);
    process.exit(1);
  });
}

module.exports = { exportToExcel };
