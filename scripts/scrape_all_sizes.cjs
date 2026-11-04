const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const products = require('../src/data/lotus_products.json');

function sortSizes(sizes) {
  const getRank = (s) => {
    const str = s.trim().toUpperCase();
    if (str.includes('M')) {
      const match = str.match(/(\d+)/);
      return match ? parseFloat(match[1]) : 0;
    }
    if (str.includes('Y')) {
      const match = str.match(/(\d+)/);
      return match ? 20 + parseFloat(match[1]) * 10 : 200;
    }
    const standard = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
    const idx = standard.indexOf(str);
    if (idx !== -1) return 500 + idx;
    return 1000;
  };
  return [...sizes].sort((a, b) => getRank(a) - getRank(b));
}

function extractSizesFromHtml(html) {
  // Find lim-size-row-only block
  const blockMatch = html.match(/class="lim-size-row-only"[\s\S]*?(?:<\/div>\s*<hr|<\/div>\s*<div class="lim-qty-wrap")/);
  const targetHtml = blockMatch ? blockMatch[0] : html;
  
  const matches = [...targetHtml.matchAll(/data-value="([^"]+)"/g)].map(m => m[1]);
  const unique = [...new Set(matches.filter(s => s && !s.includes('http') && s.length < 20))];
  return sortSizes(unique);
}

async function scrapeAllSizes() {
  console.log(`Starting real size extraction for ${products.length} products from Lotus Imall...`);
  const sizesMap = {};
  let successCount = 0;

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    process.stdout.write(`[${i + 1}/${products.length}] ${p.id} (${p.name.slice(0, 30)}...): `);

    if (!p.lotusUrl) {
      console.log('No lotusUrl, skipping');
      continue;
    }

    try {
      const cmd = `curl -s -L -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" -H "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8" -H "Accept-Language: en-US,en;q=0.9" "${p.lotusUrl}"`;
      const html = execSync(cmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024, timeout: 15000 });
      
      const realSizes = extractSizesFromHtml(html);
      if (realSizes && realSizes.length > 0) {
        p.sizes = realSizes;
        sizesMap[p.id] = realSizes;
        successCount++;
        console.log(`✓ Found ${realSizes.length} sizes: [${realSizes.join(', ')}]`);
      } else {
        console.log(`- No size buttons found, keeping current: [${(p.sizes || []).join(', ')}]`);
      }
    } catch (err) {
      console.log(`✗ Error: ${err.message}`);
    }

    // Small delay to be polite to server
    await new Promise(r => setTimeout(r, 200));
  }

  console.log(`\n======================================================`);
  console.log(`Extracted real Lotus Imall sizes for ${successCount}/${products.length} products.`);
  console.log(`======================================================\n`);

  // Save sizes mapping backup
  const sizesJsonPath = path.join(__dirname, '../src/data/lotus_sizes.json');
  fs.writeFileSync(sizesJsonPath, JSON.stringify(sizesMap, null, 2), 'utf8');
  console.log(`Saved sizes map to ${sizesJsonPath}`);

  // Save updated lotus_products.json
  const lotusJsonPath = path.join(__dirname, '../src/data/lotus_products.json');
  fs.writeFileSync(lotusJsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log(`Saved updated products to ${lotusJsonPath}`);
}

scrapeAllSizes();
