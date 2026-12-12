import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const executablePath =
  process.env.HOME +
  '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const browser = await chromium.launch({ executablePath });

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  // Dismiss the consent banner so it does not sit over the review shots.
  const noThanks = page.getByRole('button', { name: 'No thanks' });
  if (await noThanks.count()) {
    await noThanks
      .first()
      .click()
      .catch(() => {});
  }
  // Scroll through the page so every `whileInView` reveal has fired, then
  // return to the top for the full-page capture.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);
}

const desktop = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
});
await desktop.goto('http://localhost:3000/design', { waitUntil: 'networkidle' });
await settle(desktop);
await desktop.screenshot({
  path: path.join(here, 'app-desktop.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

// Open the venues mega menu and capture it.
await desktop.getByRole('button', { name: 'Venues' }).hover();
await desktop.waitForTimeout(600);
await desktop.screenshot({ path: path.join(here, 'app-mega-menu.jpg'), type: 'jpeg', quality: 82 });

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
await mobile.goto('http://localhost:3000/design', { waitUntil: 'networkidle' });
await settle(mobile);
await mobile.screenshot({
  path: path.join(here, 'app-mobile.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

await browser.close();
console.log('shot app desktop, mega menu, mobile');
