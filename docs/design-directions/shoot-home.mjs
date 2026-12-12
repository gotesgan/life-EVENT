import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const executablePath =
  process.env.HOME +
  '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const browser = await chromium.launch({ executablePath });

async function settle(page) {
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.fonts.ready);
  const noThanks = page.getByRole('button', { name: 'No thanks' });
  if (await noThanks.count())
    await noThanks
      .first()
      .click()
      .catch(() => {});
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
await desktop.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
await settle(desktop);
await desktop.screenshot({
  path: path.join(here, 'home-desktop.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

await desktop.goto('http://localhost:3000/destinations', { waitUntil: 'domcontentloaded' });
await settle(desktop);
await desktop.screenshot({
  path: path.join(here, 'destinations-desktop.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
await mobile.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
await settle(mobile);
await mobile.screenshot({
  path: path.join(here, 'home-mobile.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

await browser.close();
console.log('shot home + destinations');
