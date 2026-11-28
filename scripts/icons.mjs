// Generuje ikony PWA (PNG) z public/favicon.svg. Uruchom: node scripts/icons.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const svg = await readFile('public/favicon.svg');
const out = 'public/icons';
await sharp(svg, { density: 600 }).resize(192, 192).png().toFile(`${out}/icon-192.png`);
await sharp(svg, { density: 600 }).resize(512, 512).png().toFile(`${out}/icon-512.png`);
// Ikona iOS i „maskable”: pełne tło bez zaokrągleń, znak mniejszy (strefa bezpieczna).
const inner = async (size, scale) => {
  const mark = await sharp(svg, { density: 600 }).resize(Math.round(size * scale)).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: '#0d1015' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png();
};
await (await inner(180, 0.9)).toFile(`${out}/apple-touch-icon.png`);
await (await inner(512, 0.7)).toFile(`${out}/icon-512-maskable.png`);
console.log('Ikony gotowe');
