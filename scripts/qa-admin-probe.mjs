import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--disable-gpu'],
});
const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
const page = await context.newPage();
let chooserSeen = false;
page.on('filechooser', async (chooser) => {
  chooserSeen = true;
  console.log('filechooser event', chooser.isMultiple());
});
page.on('console', (message) => {
  if (message.type() === 'error') console.log('console error:', message.text());
});
page.on('pageerror', (error) => console.log('page error:', error.message));

await page.goto('http://127.0.0.1:4321/admin/index.html', { waitUntil: 'networkidle', timeout: 30000 });
console.log('title:', await page.title());
console.log('buttons:', await page.getByRole('button').allTextContents());
await page.getByRole('button', { name: '使用本地仓库' }).click();
await page.waitForTimeout(2500);
console.log('filechooser seen:', chooserSeen);
console.log('body text head:', (await page.locator('body').innerText()).slice(0, 500).replace(/\n/g, ' | '));
await browser.close();
