const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const products = require('../src/data/lotus_products.json');

function getGalleryForUrl(url) {
  try {
    const cmd = `curl -s -L -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8" -H "Accept-Language: en-US,en;q=0.9" "${url}"`;
    const html = execSync(cmd, { timeout: 10000, encoding: 'utf8' });
    
    // Look for thumbs-slider or main media
    const thumbsMatch = html.match(/class="thumbs-slider"[\s\S]*?(?:<\/section>|<div class="tf-product-info-list")/);
    const searchScope = thumbsMatch ? thumbsMatch[0] : html;
    
    const matches = searchScope.match(/https:\/\/img\.lotusimall\.com\/[^\s"'<>]+/g) || [];
    const clean = [];
    const seen = new Set();
    
    for (const u of matches) {
      const raw = u.split('?')[0].replace(/\/+tr:[^/]+\//, '/').replace(/([^:])\/{2,}/g, '$1/');
      if (raw.includes('/Product/3958/uc_') && !seen.has(raw)) {
        seen.add(raw);
        clean.push(raw);
      }
    }
    return clean;
  } catch (err) {
    return [];
  }
}

async function run() {
  console.log(`Starting pose fetch for ${products.length} products...`);
  let updatedCount = 0;
  
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    process.stdout.write(`[${i + 1}/${products.length}] Fetching ${p.id}... `);
    
    if (!p.lotusUrl) {
      console.log('No lotusUrl, skipping');
      continue;
    }
    
    const poses = getGalleryForUrl(p.lotusUrl);
    if (poses.length > 0) {
      p.gallery = poses;
      // Make sure p.image is the first pose
      if (poses[0]) p.image = poses[0];
      updatedCount++;
      console.log(`✓ Found ${poses.length} poses`);
    } else {
      console.log(`- Retained current (${(p.gallery || []).length})`);
    }
    
    // Slight pause to be polite to server
    await new Promise(r => setTimeout(r, 250));
  }
  
  console.log(`\nFinished! Updated ${updatedCount} products with real pose galleries.`);
  
  // Write back to lotus_products.json
  const jsonPath = path.join(__dirname, '../src/data/lotus_products.json');
  fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log(`Saved updated JSON to ${jsonPath}`);
  
  // Also update src/data/products.ts
  const tsPath = path.join(__dirname, '../src/data/products.ts');
  const tsContent = `import { Product } from '../types';

export const LOTUS_BRAND_URL = 'https://lotusimall.com/Brands/killus-fashion';

export const products: Product[] = ${JSON.stringify(products, null, 2)};
`;
  fs.writeFileSync(tsPath, tsContent, 'utf8');
  console.log(`Saved updated TS to ${tsPath}`);
}

run();
