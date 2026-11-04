const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

async function generateBlankTemplate() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'KILLUS FASHION CMS';
  workbook.created = new Date();

  // ─────────────────────────────────────────────────────────────
  // SHEET 1: Master Catalog (Color-Wise) Template
  // ─────────────────────────────────────────────────────────────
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

  // Header Styling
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

  // Sample Rows (showing how to fill in)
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
      gallery: 'https://img.lotusimall.com/Sample/shirt_front.jpg ; https://img.lotusimall.com/Sample/shirt_back.jpg ; https://img.lotusimall.com/Sample/shirt_detail.jpg',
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
        fgColor: { argb: idx === 0 ? 'FFFFFBEB' : 'FFFDF2F8' }, // Subtle soft highlight for samples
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

  // Add 15 blank formatted rows for easy direct typing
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

  // ─────────────────────────────────────────────────────────────
  // SHEET 2: Variants Template (Color & Size-Wise)
  // ─────────────────────────────────────────────────────────────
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
      fgColor: { argb: 'FF065F46' }, // Forest emerald theme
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

  // ─────────────────────────────────────────────────────────────
  // SHEET 3: Instructions & Guidelines
  // ─────────────────────────────────────────────────────────────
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

  // Ensure directories exist
  const publicDir = path.join(__dirname, '../public/data');
  const srcDir = path.join(__dirname, '../src/data');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(srcDir)) fs.mkdirSync(srcDir, { recursive: true });

  const targetPublic = path.join(publicDir, 'killus_fashion_blank_template.xlsx');
  const targetSrc = path.join(srcDir, 'killus_fashion_blank_template.xlsx');

  await workbook.xlsx.writeFile(targetPublic);
  await workbook.xlsx.writeFile(targetSrc);

  console.log('✓ Successfully generated blank template Excel files:');
  console.log('  -', targetPublic);
  console.log('  -', targetSrc);
}

generateBlankTemplate().catch((err) => {
  console.error('Error generating blank template:', err);
  process.exit(1);
});

