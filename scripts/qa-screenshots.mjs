import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs/qa');
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4321';
const edge = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const pages = [
  { name: 'home-1440', path: '/', width: 1440, height: 1000 },
  { name: 'home-360', path: '/', width: 360, height: 900, fullPage: false },
  { name: 'home-360-roles', path: '/', width: 360, height: 900, fullPage: false, anchor: '#roles' },
  { name: 'home-360-work', path: '/', width: 360, height: 900, fullPage: false, anchor: '#work' },
  { name: 'roles-ui-1440', path: '/roles/ui/', width: 1440, height: 1000 },
  { name: 'roles-motion-1440', path: '/roles/motion/', width: 1440, height: 1000 },
  { name: 'roles-modeling-1440', path: '/roles/modeling/', width: 1440, height: 1000 },
  { name: 'roles-painting-1440', path: '/roles/painting/', width: 1440, height: 1000 },
  { name: 'roles-code-1440', path: '/roles/code/', width: 1440, height: 1000 },
  { name: 'roles-ai-1440', path: '/roles/ai/', width: 1440, height: 1000 },
  { name: 'roles-graphic-1440', path: '/roles/graphic/', width: 1440, height: 1000 },
  { name: 'work-1440', path: '/work/', width: 1440, height: 1000 },
  { name: 'project-mocap-1440', path: '/work/mocap-action-demo/', width: 1440, height: 1000 },
  { name: 'project-comfyui-1440', path: '/work/comfyui-workflow/', width: 1440, height: 1000 },
  { name: 'project-fffox-1440', path: '/work/fffox/', width: 1440, height: 1000 },
  { name: 'project-ooo-1440', path: '/work/ooo/', width: 1440, height: 1000 },
  { name: 'project-building-speak-1440', path: '/work/building-speak/', width: 1440, height: 1000 },
  { name: 'project-projectforge-1440', path: '/work/projectforge/', width: 1440, height: 1000 },
  { name: 'project-herb-1440', path: '/work/herb/', width: 1440, height: 1000 },
  { name: 'project-moni-1440', path: '/work/moni/', width: 1440, height: 1000 },
  { name: 'project-illustrations-1440', path: '/work/illustrations/', width: 1440, height: 1000 },
  { name: 'project-sketchbook-1440', path: '/work/sketchbook/', width: 1440, height: 1000 },
  { name: 'project-imma-1440', path: '/work/imma/', width: 1440, height: 1000 },
  { name: 'note-sucklood-1440', path: '/notes/sucklood/', width: 1440, height: 1000 },
  { name: 'notes-1440', path: '/notes/', width: 1440, height: 1000 },
  { name: 'about-1440', path: '/about/', width: 1440, height: 1000 },
  { name: 'contact-1440', path: '/contact/', width: 1440, height: 1000 },
  { name: 'home-768', path: '/', width: 768, height: 900 },
  { name: 'admin-1440', path: '/admin/index.html', width: 1440, height: 1000 },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: edge, headless: true, args: ['--disable-gpu'] });
const report = [];

for (const item of pages) {
  const context = await browser.newContext({
    viewport: { width: item.width, height: item.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => failedRequests.push(`${request.method()} ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`);
  });

  await page.goto(`${base}${item.path}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);

  // Scroll through the page so lazy images and IntersectionObserver reveals run.
  const height = await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
  for (let y = 0; y < height; y += item.height) {
    await page.evaluate((nextY) => window.scrollTo({ top: nextY, behavior: 'instant' }), y);
    await page.waitForTimeout(180);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(350);

  if (item.anchor) {
    await page.evaluate((selector) => {
      document.querySelector(selector)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, item.anchor);
    await page.waitForTimeout(400);
  }

  await page.evaluate(async () => {
    const images = Array.from(document.images);
    images.forEach((image) => {
      image.loading = 'eager';
    });
    await Promise.all(
      images.map(async (image) => {
        if (!image.complete) {
          await new Promise((resolve) => {
            const done = () => resolve(undefined);
            image.addEventListener('load', done, { once: true });
            image.addEventListener('error', done, { once: true });
            window.setTimeout(done, 3000);
          });
        }
        await image.decode?.().catch(() => undefined);
      }),
    );
  });

  const metrics = await page.evaluate(() => {
    const images = Array.from(document.images);
    const reveal = Array.from(document.querySelectorAll('.reveal'));
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      images: images.length,
      brokenImages: images.filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')),
      hiddenReveal: reveal.filter((element) => !element.classList.contains('is-visible')).length,
      h1: document.querySelectorAll('h1').length,
    };
  });

  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  });

  await page.screenshot({
    path: join(outDir, `${item.name}.png`),
    fullPage: item.fullPage ?? true,
    animations: 'disabled',
  });

  report.push({
    page: item.name,
    url: item.path,
    overflow: metrics.scrollWidth > metrics.innerWidth + 1,
    images: metrics.images,
    brokenImages: metrics.brokenImages,
    hiddenReveal: metrics.hiddenReveal,
    h1: metrics.h1,
    consoleErrors,
    pageErrors,
    failedRequests,
    badResponses,
  });

  await context.close();
}

await browser.close();

console.log(JSON.stringify(report, null, 2));
