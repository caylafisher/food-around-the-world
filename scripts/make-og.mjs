// Regenerates public/og.png (the 1200x630 social share image). Run: npm run og
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/og.png');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f6ecd6"/>
  <rect x="24" y="24" width="1152" height="582" fill="none" stroke="#2b2118" stroke-width="4"/>
  <rect x="38" y="38" width="1124" height="554" fill="none" stroke="#2b2118" stroke-width="1.5"/>
  <text x="600" y="150" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="8" fill="#6b5a48">A TRAVEL JOURNAL OF</text>
  <text x="600" y="290" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="120" fill="#2b2118">Food Around</text>
  <text x="600" y="410" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="120" fill="#2b2118">the World</text>
  <g transform="translate(600 505) rotate(-3)">
    <rect x="-390" y="-42" width="780" height="84" rx="8" fill="none" stroke="#d9482b" stroke-width="5"/>
    <rect x="-382" y="-34" width="764" height="68" rx="5" fill="none" stroke="#d9482b" stroke-width="2" stroke-dasharray="10 7"/>
    <text x="0" y="14" text-anchor="middle" font-family="Georgia, serif" font-size="36" letter-spacing="4" fill="#d9482b">ONE PLATE, ONE STAMP AT A TIME</text>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log(`Wrote ${out}`);
