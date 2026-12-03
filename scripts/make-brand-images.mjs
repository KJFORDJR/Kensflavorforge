// Makes the images to upload to Buttondown (and anywhere else that wants a square icon or a share card).
// Usage: node scripts/make-brand-images.mjs   ->  writes into brand/
import sharp from 'sharp';
import fs from 'node:fs';

const IRON = '#1C1612';
const GOLD = '#F5B829';
fs.mkdirSync('brand', { recursive: true });

// Logo on the iron background, centered, with room around it.
async function card(width, height, logoHeight, border = 0) {
  const logo = await sharp('src/assets/logo.png').resize({ height: logoHeight }).toBuffer();
  const meta = await sharp(logo).metadata();
  let img = sharp({ create: { width, height, channels: 4, background: IRON } }).composite([
    { input: logo, left: Math.round((width - meta.width) / 2), top: Math.round((height - meta.height) / 2) },
  ]);
  if (border) {
    // Gold rule inside the edge, like the site's frames.
    const svg = `<svg width="${width}" height="${height}"><rect x="${border / 2}" y="${border / 2}" width="${width - border}" height="${height - border}" fill="none" stroke="${GOLD}" stroke-width="${border}"/></svg>`;
    img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(svg) }]);
  }
  return img.png({ compressionLevel: 9 });
}

// Buttondown icon: 300 x 300 square PNG (their recommended size). Also a 600 version for sharp screens.
await (await card(300, 300, 250)).toFile('brand/icon-300.png');
await (await card(600, 600, 500)).toFile('brand/icon-600.png');
// Share image: 1200 x 630, shown when the newsletter is shared on social media.
await (await card(1200, 630, 500, 16)).toFile('brand/share-1200x630.png');
console.log('wrote brand/icon-300.png, brand/icon-600.png, brand/share-1200x630.png');
