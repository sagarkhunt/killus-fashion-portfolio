const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '../public/assets/kids');

function loadBmp(filePath) {
  const tmpBmp = `/tmp/tmp_in_${path.basename(filePath)}.bmp`;
  execSync(`sips -s format bmp "${filePath}" --out "${tmpBmp}"`, { stdio: 'ignore' });
  const buf = fs.readFileSync(tmpBmp);
  fs.unlinkSync(tmpBmp);
  const dataOffset = buf.readUInt32LE(10);
  const width = buf.readInt32LE(18);
  const rawHeight = buf.readInt32LE(22);
  const height = Math.abs(rawHeight);
  const topDown = rawHeight < 0;
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  return { buf, dataOffset, width, height, topDown, rowSize };
}

function saveBmpAsJpg(bmpData, outJpgPath) {
  const tmpBmp = outJpgPath + '.bmp';
  fs.writeFileSync(tmpBmp, bmpData.buf);
  execSync(`sips -s format jpeg -s formatOptions 90 "${tmpBmp}" --out "${outJpgPath}"`, { stdio: 'ignore' });
  fs.unlinkSync(tmpBmp);
}

function getPixelOffset(bmp, x, y) {
  const rowIdx = bmp.topDown ? y : (bmp.height - 1 - y);
  return bmp.dataOffset + rowIdx * bmp.rowSize + x * 3;
}

/**
 * Tight studio background flood-fill (stops sharply at garment edges).
 */
function buildBackgroundMask(bmp) {
  const { width, height, buf } = bmp;
  const visited = new Uint8Array(width * height);
  const o0 = getPixelOffset(bmp, 5, 5);
  const bgB = buf[o0], bgG = buf[o0 + 1], bgR = buf[o0 + 2];

  const queue = new Int32Array(width * height);
  let head = 0, tail = 0;
  const seeds = [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]];
  for (const [sx, sy] of seeds) {
    const p = sy * width + sx;
    if (!visited[p]) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;

    const neighbors = [
      x > 0 ? p - 1 : -1,
      x + 1 < width ? p + 1 : -1,
      y > 0 ? p - width : -1,
      y + 1 < height ? p + width : -1,
    ];
    for (const np of neighbors) {
      if (np < 0 || visited[np]) continue;
      const nx = np % width;
      const ny = (np - nx) / width;
      const idx = getPixelOffset(bmp, nx, ny);
      const b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
      // Studio off-white backdrop is consistently warm (r - b >= 3) and bright; white cotton shirt is neutral cool (r - b <= 2)
      const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
      const lum = (r + g + b) / 3;
      if (dist <= 30 && lum >= 220 && (r - b >= 3 || nx < width * 0.28 || nx > width * 0.72 || ny < height * 0.24)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }
  return visited;
}

/**
 * Pattern overlay preserving realistic shading
 */
function applyPattern(baseRGB, x, y, patternType, accentRGB) {
  const [r, g, b] = baseRGB;
  const [ar, ag, ab] = accentRGB || [255, 255, 255];

  if (!patternType) return [r, g, b];

  if (patternType === 'stripe') {
    const mod = x % 22;
    if (mod < 4) {
      return [
        Math.round(r * 0.25 + ar * 0.75),
        Math.round(g * 0.25 + ag * 0.75),
        Math.round(b * 0.25 + ab * 0.75),
      ];
    }
    return [r, g, b];
  }

  if (patternType === 'check') {
    const cx = x % 22;
    const cy = y % 22;
    const inX = cx < 9;
    const inY = cy < 9;
    if (inX && inY) {
      return [
        Math.round(r * 0.72 + ar * 0.28),
        Math.round(g * 0.72 + ag * 0.28),
        Math.round(b * 0.72 + ab * 0.28),
      ];
    } else if (inX || inY) {
      return [
        Math.round(r * 0.62 + 245 * 0.38),
        Math.round(g * 0.62 + 245 * 0.38),
        Math.round(b * 0.62 + 245 * 0.38),
      ];
    }
    return [r, g, b];
  }

  if (['floral', 'safari', 'dino', 'panda', 'nautical', 'palm'].includes(patternType)) {
    const row = Math.floor(y / 38);
    const tx = (x + (row % 2) * 19) % 38;
    const ty = y % 38;
    const dx = tx - 19;
    const dy = ty - 19;
    const d2 = dx * dx + dy * dy;
    const blendAccent = (amt = 0.68) => [
      Math.round(r * (1 - amt) + ar * amt),
      Math.round(g * (1 - amt) + ag * amt),
      Math.round(b * (1 - amt) + ab * amt),
    ];

    if (patternType === 'nautical') {
      if (d2 < 24 || (Math.abs(dx) < 2 && Math.abs(dy) < 7) || (Math.abs(dy) < 2 && Math.abs(dx) < 5)) {
        return blendAccent(0.75);
      }
      return [r, g, b];
    }
    if (patternType === 'palm') {
      if ((Math.abs(dx) < 2 && Math.abs(dy) < 9) || (Math.abs(dx - dy) < 2 && d2 < 85) || (Math.abs(dx + dy) < 2 && d2 < 85)) {
        return blendAccent(0.72);
      }
      return [r, g, b];
    }
    if (patternType === 'panda') {
      if (d2 < 26 || (dx + 4) ** 2 + (dy + 4) ** 2 < 7 || (dx - 4) ** 2 + (dy + 4) ** 2 < 7) {
        return blendAccent(0.75);
      }
      return [r, g, b];
    }
    if (patternType === 'dino' || patternType === 'safari') {
      if (d2 < 32 || ((dx - 5) ** 2 + (dy + 4) ** 2 < 12)) {
        return blendAccent(0.70);
      }
      return [r, g, b];
    }
    const angle = Math.atan2(dy, dx);
    const rad = Math.sqrt(d2);
    const petal = 5.2 + 2.4 * Math.cos(5 * angle);
    if (rad < 2.4) return [245, 200, 66];
    if (rad < petal) return blendAccent(0.72);
    return [r, g, b];
  }

  return [r, g, b];
}

/**
 * Edit Green Formal Shirt + Beige Trousers base (`prod_3638386.jpg`)
 */
function makeFromGreenTrouserBase(baseBmp, outPath, cfg) {
  const buf = Buffer.from(baseBmp.buf);
  const { width, height } = baseBmp;

  for (let y = 0; y < height; y++) {
    const yf = y / height;
    for (let x = 0; x < width; x++) {
      const xf = x / width;
      if (xf < 0.28 || xf > 0.72) continue;

      const idx = getPixelOffset(baseBmp, x, y);
      const b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // 1. Shirt + Bowtie mask (green chroma in upper body)
      if (yf >= 0.20 && yf <= 0.57) {
        const greenDom = Math.min(g - r, g - b * 0.92);
        const isDarkShadowGreen =
          cfg.isWhiteShirt &&
          xf >= 0.35 &&
          xf <= 0.65 &&
          yf >= 0.22 &&
          yf <= 0.51 &&
          g >= r &&
          g >= b - 2 &&
          lum < 145;
        if (greenDom > 1 || isDarkShadowGreen) {
          const alpha = isDarkShadowGreen ? 1 : Math.min(1, (greenDom - 1) / 7);
          const [baseR, baseG, baseB] = applyPattern(cfg.shirtRGB, x, y, cfg.shirtPattern, cfg.shirtAccent);

          let nr, ng, nb;
          if (cfg.isWhiteShirt) {
            // Crisp clean matte white tone curve eliminating any green shadow cast
            const lLift = Math.min(252, Math.max(206, Math.round(212 + (lum / 145) * 38)));
            nr = Math.round((lLift * baseR) / 255);
            ng = Math.round((lLift * baseG) / 255);
            nb = Math.round((lLift * baseB) / 255);
          } else {
            const shade = Math.min(1.65, Math.max(0.22, (lum / 95) * (cfg.shirtLum || 1.0)));
            nr = Math.min(255, Math.max(0, Math.round(baseR * shade)));
            ng = Math.min(255, Math.max(0, Math.round(baseG * shade)));
            nb = Math.min(255, Math.max(0, Math.round(baseB * shade)));
          }

          buf[idx] = Math.round(b * (1 - alpha) + nb * alpha);
          buf[idx + 1] = Math.round(g * (1 - alpha) + ng * alpha);
          buf[idx + 2] = Math.round(r * (1 - alpha) + nr * alpha);
          continue;
        }
      }

      // 2. Trousers mask (`y = 0.43 .. 0.84`, strictly excluding hands via warm skin r - g > 44)
      if (cfg.pantsRGB && yf >= 0.43 && yf <= 0.84 && xf >= 0.355 && xf <= 0.645) {
        const isSkinHand = yf >= 0.492 && yf <= 0.630 && (xf < 0.388 || xf > 0.612) && r - g > 44;
        if (!isSkinHand && r - b >= 14 && r - b <= 82 && r - g <= 44 && g - b >= 8 && lum >= 75 && lum <= 245) {
          const shade = Math.min(1.35, Math.max(0.26, lum / 178));
          const [pr, pg, pb] = cfg.pantsRGB;
          buf[idx] = Math.min(255, Math.max(0, Math.round(pb * shade)));
          buf[idx + 1] = Math.min(255, Math.max(0, Math.round(pg * shade)));
          buf[idx + 2] = Math.min(255, Math.max(0, Math.round(pr * shade)));
        }
      }
    }
  }

  saveBmpAsJpg({ ...baseBmp, buf }, outPath);
}

/**
 * Recolor Beige Pants on Black Shirt (`prod_3638370.jpg`) -> Mustard Yellow Pants (`3638536`)
 */
function makeFromBlackTrouserBase(baseBmp, outPath, pantsRGB) {
  const buf = Buffer.from(baseBmp.buf);
  const { width, height } = baseBmp;
  const [pr, pg, pb] = pantsRGB;

  for (let y = 0; y < height; y++) {
    const yf = y / height;
    if (yf < 0.43 || yf > 0.865) continue;
    for (let x = 0; x < width; x++) {
      const xf = x / width;
      if (xf < 0.355 || xf > 0.645) continue;
      const idx = getPixelOffset(baseBmp, x, y);
      const b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const inHandZone = yf >= 0.492 && yf <= 0.642 && (xf < 0.392 || xf > 0.608);
      if (!inHandZone && r - b >= 12 && r - b <= 78 && r - g <= 44 && g - b >= 6 && lum >= 75 && lum <= 242) {
        const shade = Math.min(1.35, Math.max(0.28, lum / 178));
        buf[idx] = Math.min(255, Math.max(0, Math.round(pb * shade)));
        buf[idx + 1] = Math.min(255, Math.max(0, Math.round(pg * shade)));
        buf[idx + 2] = Math.min(255, Math.max(0, Math.round(pr * shade)));
      }
    }
  }
  saveBmpAsJpg({ ...baseBmp, buf }, outPath);
}

function isInsideShortsBaseShirt(xf, yf) {
  if (yf < 0.240 || yf > 0.490) return false;
  if (yf < 0.275) {
    const t = (yf - 0.240) / 0.035;
    return xf >= 0.425 - t * 0.065 && xf <= 0.575 + t * 0.075;
  }
  if (yf <= 0.402) {
    const t = (yf - 0.275) / 0.127;
    return xf >= 0.360 - t * 0.045 && xf <= 0.650 + t * 0.045;
  }
  return xf >= 0.394 && xf <= 0.612;
}

/**
 * Edit Half-Sleeve White Ribbed Shirt + Beige Shorts base (`prod_3618391.jpg`)
 */
function makeFromShortsBase(baseBmp, _bgMask, outPath, cfg) {
  const buf = Buffer.from(baseBmp.buf);
  const { width, height } = baseBmp;

  for (let y = 0; y < height; y++) {
    const yf = y / height;
    if (yf < 0.240 || yf > 0.710) continue;

    for (let x = 0; x < width; x++) {
      const xf = x / width;
      if (xf < 0.31 || xf > 0.70) continue;

      const idx = getPixelOffset(baseBmp, x, y);
      const b = buf[idx], g = buf[idx + 1], r = buf[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      // Skin & wooden button exclusion for shirt only (yf <= 0.49)
      const isNeckOrArm = (yf < 0.275 && r - b >= 14) || ((xf < 0.395 || xf > 0.608) && yf > 0.39 && yf < 0.49 && r - b >= 14);
      if (isNeckOrArm) continue;

      // Studio cream background exclusion outside inner chest box
      const inInnerChest = xf >= 0.405 && xf <= 0.595 && yf >= 0.28 && yf <= 0.465;
      const isWarmStudioBg = !inInnerChest && lum >= 232 && r - b >= 3;

      // 1. Half-sleeve white ribbed shirt inside exact silhouette polygon
      if (isInsideShortsBaseShirt(xf, yf) && !isWarmStudioBg && sat <= (inInnerChest ? 34 : 24) && lum >= 115) {
        const [sr, sg, sb] = applyPattern(cfg.shirtRGB, x, y, cfg.shirtPattern, cfg.shirtAccent);
        const shade = Math.min(1.06, Math.max(0.62, lum / 228));
        buf[idx] = Math.min(255, Math.max(0, Math.round(sb * shade)));
        buf[idx + 1] = Math.min(255, Math.max(0, Math.round(sg * shade)));
        buf[idx + 2] = Math.min(255, Math.max(0, Math.round(sr * shade)));
        continue;
      }

      // 2. Beige Shorts (`y = 0.455 .. 0.708`, `x = 0.368 .. 0.632`, excluding hands via skin saturation)
      if (cfg.shortsRGB && yf >= 0.455 && yf <= 0.708 && xf >= 0.368 && xf <= 0.632) {
        const isSkinHand = yf >= 0.495 && yf <= 0.625 && (xf < 0.388 || xf > 0.612) && r - g > 44;
        if (!isSkinHand && r - b >= 14 && r - b <= 82 && r - g <= 44 && g - b >= 8 && lum >= 72 && lum <= 242) {
          const [pr, pg, pb] = cfg.shortsRGB;
          if (cfg.isWhiteShorts) {
            const lLift = Math.min(248, Math.max(206, Math.round(210 + (lum / 200) * 36)));
            buf[idx] = lLift;
            buf[idx + 1] = lLift;
            buf[idx + 2] = lLift;
          } else {
            const shade = Math.min(1.35, Math.max(0.28, lum / 178));
            buf[idx] = Math.min(255, Math.max(0, Math.round(pb * shade)));
            buf[idx + 1] = Math.min(255, Math.max(0, Math.round(pg * shade)));
            buf[idx + 2] = Math.min(255, Math.max(0, Math.round(pr * shade)));
          }
        }
      }
    }
  }

  saveBmpAsJpg({ ...baseBmp, buf }, outPath);
}

console.log('Re-generating clean studio variants...');
const greenBase = loadBmp(path.join(OUT_DIR, 'prod_3638386.jpg'));
const blackBase = loadBmp(path.join(OUT_DIR, 'prod_3638370.jpg'));
const shortsBase = loadBmp(path.join(OUT_DIR, 'prod_3618391.jpg'));
const shortsBgMask = buildBackgroundMask(shortsBase);

// Bowtie color variants
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638394.jpg'), { shirtRGB: [168, 140, 208], shirtLum: 1.05 });
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638410.jpg'), { shirtRGB: [228, 152, 178], shirtLum: 1.05 });
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638418.jpg'), { shirtRGB: [178, 30, 38], shirtLum: 0.95 });
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638426.jpg'), { shirtRGB: [108, 168, 220], shirtLum: 1.05 });
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638434.jpg'), { shirtRGB: [250, 250, 248], isWhiteShirt: true });

// Checkered Shirt + White Shorts Sets (5 variants)
const checkeredConfigs = [
  { id: '3638442', shirtRGB: [72, 130, 198], shirtPattern: 'check', shirtAccent: [248, 248, 248], isWhiteShorts: true, shortsRGB: [246, 246, 244] },
  { id: '3638448', shirtRGB: [48, 136, 128], shirtPattern: 'check', shirtAccent: [92, 168, 214], isWhiteShorts: true, shortsRGB: [246, 246, 244] },
  { id: '3638454', shirtRGB: [38, 86, 178], shirtPattern: 'check', shirtAccent: [228, 238, 250], isWhiteShorts: true, shortsRGB: [246, 246, 244] },
  { id: '3638460', shirtRGB: [74, 152, 82], shirtPattern: 'check', shirtAccent: [242, 206, 68], isWhiteShorts: true, shortsRGB: [246, 246, 244] },
  { id: '3638648', shirtRGB: [226, 138, 168], shirtPattern: 'check', shirtAccent: [112, 166, 224], isWhiteShorts: true, shortsRGB: [246, 246, 244] },
];
for (const c of checkeredConfigs) {
  makeFromShortsBase(shortsBase, shortsBgMask, path.join(OUT_DIR, `prod_${c.id}.jpg`), c);
}

// Cargo Pant Full-Sleeve Sets (8 variants)
const cargoConfigs = [
  { id: '3638480', shirtRGB: [42, 42, 46], pantsRGB: [118, 76, 48], shirtLum: 0.92 },
  { id: '3638487', shirtRGB: [122, 82, 52], pantsRGB: [36, 36, 40], shirtLum: 1.0 },
  { id: '3638494', shirtRGB: [128, 30, 44], pantsRGB: [36, 36, 40], shirtLum: 0.95 },
  { id: '3638501', shirtRGB: [104, 174, 226], pantsRGB: [36, 36, 40], shirtLum: 1.05 },
  { id: '3638508', shirtRGB: [250, 250, 248], isWhiteShirt: true, pantsRGB: [36, 36, 40] },
  { id: '3638515', shirtRGB: [98, 122, 76], shirtPattern: 'palm', shirtAccent: [238, 232, 204], pantsRGB: [36, 36, 40] },
  { id: '3638522', shirtRGB: [44, 68, 118], shirtPattern: 'nautical', shirtAccent: [232, 238, 248], pantsRGB: [36, 36, 40] },
  { id: '3638529', shirtRGB: [218, 198, 168], shirtPattern: 'floral', shirtAccent: [112, 82, 54], pantsRGB: [36, 36, 40] },
];
for (const c of cargoConfigs) {
  makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, `prod_${c.id}.jpg`), c);
}

// Mustard Yellow Pants Sets (2 variants)
makeFromBlackTrouserBase(blackBase, path.join(OUT_DIR, 'prod_3638536.jpg'), [214, 158, 38]);
makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, 'prod_3638542.jpg'), {
  shirtRGB: [250, 250, 248],
  isWhiteShirt: true,
  pantsRGB: [214, 158, 38],
});

// Printed Shirt & Shorts Sets (14 variants)
const shortsPrintConfigs = [
  { id: '3638548', shirtRGB: [236, 240, 224], shirtPattern: 'dino', shirtAccent: [74, 134, 78], shortsRGB: [152, 130, 96] },
  { id: '3638554', shirtRGB: [242, 234, 214], shirtPattern: 'safari', shirtAccent: [132, 92, 52], shortsRGB: [88, 108, 68] },
  { id: '3638560', shirtRGB: [246, 238, 228], shirtPattern: 'floral', shirtAccent: [212, 88, 102], shortsRGB: [72, 110, 146] },
  { id: '3638566', shirtRGB: [244, 244, 242], shirtPattern: 'panda', shirtAccent: [36, 36, 40], shortsRGB: [42, 42, 48] },
  { id: '3638572', shirtRGB: [232, 212, 186], shirtPattern: 'palm', shirtAccent: [68, 98, 72], shortsRGB: [176, 148, 112] },
  { id: '3638579', shirtRGB: [134, 184, 226], shirtPattern: 'palm', shirtAccent: [245, 248, 252], shortsRGB: [52, 92, 146] },
  { id: '3638586', shirtRGB: [244, 236, 216], shirtPattern: 'floral', shirtAccent: [172, 114, 68], shortsRGB: [192, 168, 134] },
  { id: '3638600', shirtRGB: [44, 64, 108], shirtPattern: 'palm', shirtAccent: [228, 238, 248], shortsRGB: [38, 54, 92] },
  { id: '3638607', shirtRGB: [246, 242, 232], shirtPattern: 'floral', shirtAccent: [224, 114, 62], shortsRGB: [168, 92, 68] },
  { id: '3638614', shirtRGB: [132, 198, 236], shirtPattern: 'palm', shirtAccent: [46, 112, 74], shortsRGB: [72, 136, 178] },
  { id: '3638621', shirtRGB: [244, 246, 250], shirtPattern: 'floral', shirtAccent: [56, 110, 186], shortsRGB: [56, 104, 172] },
  { id: '3638628', shirtRGB: [244, 246, 248], shirtPattern: 'nautical', shirtAccent: [36, 68, 128], shortsRGB: [38, 58, 108] },
  { id: '3638635', shirtRGB: [246, 224, 108], shirtPattern: 'floral', shirtAccent: [212, 118, 42], shortsRGB: [176, 152, 98] },
  { id: '3638642', shirtRGB: [98, 154, 102], shirtPattern: 'floral', shirtAccent: [244, 244, 236], shortsRGB: [198, 178, 146] },
];
for (const c of shortsPrintConfigs) {
  makeFromShortsBase(shortsBase, shortsBgMask, path.join(OUT_DIR, `prod_${c.id}.jpg`), c);
}

// 6 Color Variants of Boys Trendy Striped Full Sleeve Shirt & Smart Formal Pant Set
const stripedConfigs = [
  { id: '3658799', shirtRGB: [44, 44, 48], shirtPattern: 'stripe', shirtAccent: [232, 222, 202], shirtLum: 0.92 },
  { id: '3658809', shirtRGB: [248, 248, 244], isWhiteShirt: true, shirtPattern: 'stripe', shirtAccent: [148, 124, 92] },
  { id: '3658819', shirtRGB: [224, 178, 56], shirtPattern: 'stripe', shirtAccent: [42, 42, 46], pantsRGB: [36, 36, 40], shirtLum: 1.05 },
  { id: '3658829', shirtRGB: [128, 86, 56], shirtPattern: 'stripe', shirtAccent: [236, 226, 212], pantsRGB: [36, 36, 40], shirtLum: 1.0 },
  { id: '3658839', shirtRGB: [64, 114, 178], shirtPattern: 'stripe', shirtAccent: [238, 242, 248], pantsRGB: [36, 36, 40], shirtLum: 1.02 },
  { id: '3658849', shirtRGB: [248, 248, 248], isWhiteShirt: true, shirtPattern: 'stripe', shirtAccent: [44, 44, 52], pantsRGB: [36, 36, 40] },
];
for (const c of stripedConfigs) {
  makeFromGreenTrouserBase(greenBase, path.join(OUT_DIR, `prod_${c.id}.jpg`), c);
}

console.log('Done! All unique outfit photos generated cleanly.');
