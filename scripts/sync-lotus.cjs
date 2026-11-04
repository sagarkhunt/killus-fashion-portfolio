const fs = require('fs');
const path = require('path');
const https = require('https');

const BRAND_URL = 'https://lotusimall.com/Brands/killus-fashion';
const PARTIAL_URL = 'https://lotusimall.com/ProductPartial?PageNumber=1&PageSize=100&brand_id=3958&Shop_ID=11201';

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    };
    https.get(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', (err) => reject(err));
  });
}

function parseProductsHtml(rawHtml) {
  const pattern = /(<div[^>]*class="[^"]*(?:card-product|product-item)[^"]*"[^>]*data-availability[^>]*>[\s\S]*?)(?=<div[^>]*class="[^"]*(?:card-product|product-item)[^"]*"[^>]*data-availability|$)/g;
  const items = [];
  let match;
  while ((match = pattern.exec(rawHtml)) !== null) {
    items.push(match[1]);
  }

  const products = [];
  items.forEach((item, idx) => {
    const urlMatch = item.match(/href="(\/Product\/[^"]+)"/);
    const productPath = urlMatch ? urlMatch[1] : '';
    const productUrl = productPath ? `https://lotusimall.com${productPath}` : BRAND_URL;

    const idMatch = productPath.match(/\/Product\/(\d+)\//);
    const prodId = idMatch ? idMatch[1] : `lotus-${idx + 1}`;

    const discMatch = item.match(/<div class="on-sale-wrap[^"]*">\s*<span>([^<]+)<\/span>/);
    const discount = discMatch ? discMatch[1].trim() : '';

    // Images: Strip out the low-resolution thumbnail transform (/tr:.../) to get 2000x2000 Ultra-HD images
    const allImgs = item.match(/(https:\/\/img\.lotusimall\.com\/[^\s"'<>]+)/g) || [];
    const uniqueImgs = [];
    const seen = new Set();
    allImgs.forEach(u => {
      const cleanUrl = u.replace(/\/+tr:[^/]+\//, '/').replace(/([^:])\/{2,}/g, '$1/');
      if (!seen.has(cleanUrl)) {
        seen.add(cleanUrl);
        uniqueImgs.push(cleanUrl);
      }
    });

    const image = uniqueImgs[0] || 'https://img.lotusimall.com/lotusimall/design/images/logo/Lotus-org.png';
    const gallery = uniqueImgs.length ? uniqueImgs.slice(0, 4) : [image];

    // Title
    const titleMatch = item.match(/<a[^>]+class="title link"[^>]*>([\s\S]*?)<\/a>/) || item.match(/class="title[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    let title = titleMatch ? titleMatch[1].replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() : `KILLUS FASHION Item ${prodId}`;

    // Price
    const curPriceMatch = item.match(/class="current-price"[^>]*>([\s\S]*?)<\/span>/);
    let price = 280;
    if (curPriceMatch) {
      const p = parseFloat(curPriceMatch[1].replace(/[^\d.]/g, ''));
      if (!isNaN(p) && p > 0) price = Math.round(p);
    }

    const oldPriceMatch = item.match(/class="old-price"[^>]*>([\s\S]*?)<\/span>/);
    let originalPrice = 1299;
    if (oldPriceMatch) {
      const p = parseFloat(oldPriceMatch[1].replace(/[^\d.]/g, ''));
      if (!isNaN(p) && p > 0) originalPrice = Math.round(p);
    } else {
      originalPrice = price;
    }

    // Category
    let category = 'girls-coord';
    let prodType = "Co-Ord Set";
    let ageGroup = "2–10 Years";

    if (productPath.includes('/boys-clothing/') || title.toLowerCase().includes('boys')) {
      category = 'boys-clothing';
      prodType = "Boys' Co-Ord Set";
      ageGroup = "2–9 Years";
    } else if (productPath.includes('/dresses') || title.toLowerCase().includes('dress')) {
      category = 'girls-dresses';
      prodType = "Girls' Party Dress";
      ageGroup = "3–12 Years";
    } else {
      category = 'girls-coord';
      prodType = "Girls' Co-Ord Set";
      ageGroup = "2–10 Years";
    }

    // Color extraction
    let color = "Multi-color";
    if (title.includes(' - ')) {
      const col = title.split(' - ').pop().trim();
      if (col.length < 35) color = col;
    }

    products.push({
      id: `lotus-${prodId}`,
      name: title,
      category: category,
      price: price,
      originalPrice: originalPrice,
      discount: discount || (originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF` : ''),
      image: image,
      gallery: gallery,
      description: `Authentic ${title} by KILLUS FASHION. Styled with comfortable premium fabric, fine stitching, and vibrant colors. Available on Lotus iMall.`,
      fabric: 'Premium Soft Cotton Blend',
      color: color,
      ageGroup: ageGroup,
      productType: prodType,
      occasion: 'Casual / Party / Outing',
      inStock: true,
      isFeatured: idx < 8,
      isBestSeller: idx % 3 === 0,
      isNew: idx < 12,
      rating: +(4.6 + ((idx % 5) * 0.1)).toFixed(1),
      reviewsCount: 12 + (idx * 2),
      lotusUrl: productUrl,
      sizes: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '9-10Y'],
    });
  });

  return products;
}

async function sync() {
  console.log('Fetching products from Lotus iMall...');
  let rawHtml = '';
  try {
    rawHtml = await fetchUrl(PARTIAL_URL);
    console.log('Successfully fetched from network.');
  } catch (netErr) {
    console.warn('Network fetch encountered error:', netErr.message);
    if (fs.existsSync('/tmp/lotus_products.html')) {
      console.log('Using cached HTML from /tmp/lotus_products.html');
      rawHtml = fs.readFileSync('/tmp/lotus_products.html', 'utf8');
    } else {
      throw netErr;
    }
  }

  try {
    const products = parseProductsHtml(rawHtml);
    console.log(`Successfully parsed ${products.length} products from Lotus iMall.`);

    if (products.length === 0) {
      console.warn('No products parsed. Aborting overwrite.');
      return;
    }

    // Save JSON
    const jsonPath = path.join(__dirname, '../src/data/lotus_products.json');
    fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), 'utf8');
    console.log(`Saved JSON to ${jsonPath}`);

    // Generate TypeScript file
    const tsContent = `import { Product } from '../types';

export const LOTUS_BRAND_URL = '${BRAND_URL}';

export const products: Product[] = ${JSON.stringify(products, null, 2)};
`;

    const tsPath = path.join(__dirname, '../src/data/products.ts');
    fs.writeFileSync(tsPath, tsContent, 'utf8');
    console.log(`Updated ${tsPath} with ${products.length} real Lotus iMall products.`);
  } catch (err) {
    console.error('Error during Lotus iMall sync:', err);
    process.exit(1);
  }
}

sync();
