// Regenerates public/og.png (the 1200x630 social share image). Run: npm run og
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/og.png');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#fff1d6"/>
  <rect x="0" y="0" width="1200" height="120" fill="#ffc233"/>
  <rect x="0" y="120" width="1200" height="6" fill="#1f1633"/>
  <rect x="0" y="510" width="1200" height="120" fill="#ff8fb1"/>
  <rect x="0" y="504" width="1200" height="6" fill="#1f1633"/>
  <text x="600" y="78" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="bold" letter-spacing="9" fill="#1f1633">A TRAVEL JOURNAL OF</text>
  <text x="600" y="295" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="132" fill="#1f1633">Food Around</text>
  <text x="600" y="425" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="132" fill="#1f1633">the World</text>
  <g transform="translate(600 572) rotate(-2)">
    <rect x="-400" y="-36" width="800" height="72" rx="36" fill="#ff4b2b" stroke="#1f1633" stroke-width="6"/>
    <text x="0" y="11" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="bold" letter-spacing="3" fill="#ffffff">ONE PLATE, ONE STAMP AT A TIME</text>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log(`Wrote ${out}`);
