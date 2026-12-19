const fs = require('fs');
const path = require('path');
const esbuild = require('../node_modules/esbuild');

const DEFAULT_EXCEL_PATH = path.join(__dirname, '../public/data/killus_fashion_products.xlsx');
const JSON_OUTPUT_SRC = path.join(__dirname, '../src/data/killus_excel_products.json');
const JSON_OUTPUT_PUBLIC = path.join(__dirname, '../public/data/killus_excel_products.json');
const LOTUS_JSON_PATH = path.join(__dirname, '../src/data/lotus_products.json');
const TS_PRODUCTS_PATH = path.join(__dirname, '../src/data/products.ts');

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

async function validateAndImportExcel(filePath = DEFAULT_EXCEL_PATH) {
  console.log(`\n======================================================`);
  console.log(`   KILLUS FASHION EXCEL VALIDATION & IMPORT SYSTEM   `);
  console.log(`======================================================`);
  console.log(`Reading Excel file: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found at: ${filePath}`);
  }

  const { parseAndValidateExcel } = await loadExcelService();
  const raw = fs.readFileSync(filePath);
  const buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  const result = await parseAndValidateExcel(buffer, path.basename(filePath));

  console.log(`\n--- VALIDATION SUMMARY ---`);
  console.log(`Total rows scanned: ${result.totalRows}`);
  console.log(`Valid products ready: ${result.validCount}`);
  console.log(`Duplicate IDs/SKUs merged: ${result.duplicateCount}`);
  console.log(`Validation Errors: ${result.errorCount}`);
  console.log(`Validation Warnings: ${result.warningCount}`);

  if (!result.success || result.products.length === 0) {
    result.issues.slice(0, 10).forEach((e) => {
      console.warn(`  [Row ${e.row}] ${e.field}: ${e.message}`);
    });
    throw new Error('Import aborted due to blocking validation errors.');
  }

  const finalProducts = result.products.filter((p) => p.availabilityStatus !== 'Deleted');
  fs.writeFileSync(JSON_OUTPUT_SRC, JSON.stringify(finalProducts, null, 2), 'utf8');
  fs.writeFileSync(LOTUS_JSON_PATH, JSON.stringify(finalProducts, null, 2), 'utf8');

  const tsContent = `import { Product } from "../types";

export const LOTUS_BRAND_URL = "/Brands/killus-fashion";

/**
 * Excel-Managed Source of Truth for Killus Fashion Catalog.
 * Synchronized from public/data/killus_fashion_products.xlsx: ${new Date().toISOString()}
 */
export const products: Product[] = ${JSON.stringify(finalProducts, null, 2)};
`;

  fs.writeFileSync(TS_PRODUCTS_PATH, tsContent, 'utf8');
  console.log(`✓ Synced ${finalProducts.length} products to JSON & ${TS_PRODUCTS_PATH}`);

  return result;
}

if (require.main === module) {
  const targetFile = process.argv[2] || DEFAULT_EXCEL_PATH;
  validateAndImportExcel(targetFile).catch((err) => {
    console.error('Fatal Excel import error:', err.message);
    process.exit(1);
  });
}

module.exports = { validateAndImportExcel };
