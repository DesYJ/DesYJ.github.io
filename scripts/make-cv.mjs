import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const source = new URL('../scripts/cv/resume.html', import.meta.url);
const outDir = new URL('../public/media/site/', import.meta.url);
const output = new URL('../public/media/site/cv.pdf', import.meta.url);

await mkdir(fileURLToPath(outDir), { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--disable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1240, height: 1754 } });
await page.goto(source.href, { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });
await page.pdf({
  path: fileURLToPath(output),
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: '0', right: '0', bottom: '0', left: '0' },
});
await browser.close();
console.log('Wrote', fileURLToPath(output));
