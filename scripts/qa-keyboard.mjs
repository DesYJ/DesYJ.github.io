import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--disable-gpu'],
});

const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle', timeout: 30000 });

const focusOrder = [];
for (let index = 0; index < 8; index += 1) {
  await page.keyboard.press('Tab');
  focusOrder.push(
    await page.evaluate(() => {
      const element = document.activeElement;
      if (!(element instanceof HTMLElement)) return '';
      return (
        element.getAttribute('aria-label') ||
        element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 60) ||
        element.tagName
      );
    }),
  );
}

await page.locator('.project-card__title a').first().focus();
await page.keyboard.press('Enter');
await page.waitForLoadState('networkidle');
await page.waitForTimeout(800);
const projectUrl = page.url();

const reduced = await context.newPage();
await reduced.emulateMedia({ reducedMotion: 'reduce' });
await reduced.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle', timeout: 30000 });
const reducedState = await reduced.evaluate(() => {
  const ticker = document.querySelector('.ticker__track');
  const hero = document.querySelector('.home-hero__visual');
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  return {
    tickerAnimation: ticker ? getComputedStyle(ticker).animationName : null,
    heroAnimation: hero ? getComputedStyle(hero).animationName : null,
    hiddenReveal: reveals.filter((element) => !element.classList.contains('is-visible')).length,
  };
});

console.log(JSON.stringify({ focusOrder, projectUrl, reducedState }, null, 2));
await browser.close();
