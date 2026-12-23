import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/media/site');
const cover = join(root, 'src/content/projects/mocap-action-demo/cover.png');
await mkdir(outDir, { recursive: true });

const base = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b0c0f"/>
      <stop offset="1" stop-color="#151922"/>
    </linearGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect x="64" y="76" width="10" height="10" rx="5" fill="#57d6ff"/>
  <text x="88" y="88" fill="#8b8f98" font-family="Consolas, monospace" font-size="18" letter-spacing="3">DESYJ / PORTFOLIO 2026</text>
  <text x="64" y="230" fill="#f2efe7" font-family="Arial, 'Microsoft YaHei', sans-serif" font-weight="700" font-size="108" letter-spacing="-5">DesYJ</text>
  <text x="64" y="286" fill="#f2efe7" font-family="Arial, 'Microsoft YaHei', sans-serif" font-weight="700" font-size="44">/ 喻绝</text>
  <text x="64" y="378" fill="#57d6ff" font-family="Consolas, monospace" font-size="20" letter-spacing="2">TECH ARTIST / MULTIDISCIPLINARY MAKER</text>
  <text x="64" y="430" fill="#8b8f98" font-family="Consolas, monospace" font-size="17" letter-spacing="1.5">UI / MOTION / 3D / PAINTING / CODE / GRAPHIC</text>
  <line x1="64" y1="504" x2="470" y2="504" stroke="#ffffff" stroke-opacity="0.2"/>
  <text x="64" y="548" fill="#666b75" font-family="Consolas, monospace" font-size="16">desyj.github.io</text>
  <rect x="626" y="118" width="510" height="394" fill="#f2efe7"/>
</svg>`;

const screenshot = await sharp(cover)
  .resize(478, 346, { fit: 'cover', position: 'attention' })
  .png()
  .toBuffer();

await sharp(Buffer.from(base))
  .composite([{ input: screenshot, left: 642, top: 142 }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(join(outDir, 'og.jpg'));

console.log('Wrote public/media/site/og.jpg');
