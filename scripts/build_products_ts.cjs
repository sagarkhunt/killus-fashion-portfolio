const fs = require('fs');
const path = require('path');

const lotusProducts = require('../src/data/lotus_products.json');
const extractedGalleries = require('../src/data/extracted_galleries.json');

const enriched = lotusProducts.map(p => {
  const poses = extractedGalleries[p.id] || (p.gallery && p.gallery.length > 1 ? p.gallery : [p.image]);
  return {
    ...p,
    gallery: poses,
  };
});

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

export const products: Product[] = ${JSON.stringify(enriched, null, 2)};
`;

fs.writeFileSync(path.join(__dirname, '../src/data/products.ts'), tsContent, 'utf8');
console.log('Successfully wrote', enriched.length, 'products to src/data/products.ts');
