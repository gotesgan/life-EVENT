import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const executablePath =
  process.env.HOME +
  '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
});
await page.goto('http://localhost:3000/design', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const noThanks = page.getByRole('button', { name: 'No thanks' });
if (await noThanks.count())
  await noThanks
    .first()
    .click()
    .catch(() => {});
await page.getByRole('button', { name: 'Switch to dark theme' }).click();
await page.waitForTimeout(1200);
await page.screenshot({
  path: path.join(here, 'app-dark.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});
await browser.close();
console.log('shot dark');
