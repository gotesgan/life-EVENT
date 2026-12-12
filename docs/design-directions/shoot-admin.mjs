import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const executablePath =
  process.env.HOME +
  '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const browser = await chromium.launch({ executablePath });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
});
const page = await context.newPage();

await page.goto('http://localhost:3000/sign-in', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('input[type=email]', { timeout: 30000 });
await page.waitForTimeout(2000);
await page.locator('input[type=email]').fill('admin@liveenvt.test');
await page.locator('input[type=password]').fill('AdminPass123!');
console.log('filled', await page.locator('input[type=email]').inputValue());
await page.getByRole('button', { name: 'Sign in' }).click();
await page.waitForTimeout(4000);
console.log('after signin', page.url(), await page.locator('[role=alert]').allTextContents());

await page.goto('http://localhost:3000/admin', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
console.log('admin url', page.url());
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: path.join(here, 'admin-desktop.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

const mobile = await context.newPage();
await mobile.setViewportSize({ width: 390, height: 844 });
await mobile.goto('http://localhost:3000/admin', { waitUntil: 'domcontentloaded' });
await mobile.waitForTimeout(2000);
await mobile.screenshot({
  path: path.join(here, 'admin-mobile.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

await browser.close();
console.log('shot admin');
