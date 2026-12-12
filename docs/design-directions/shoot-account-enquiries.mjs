import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const executablePath = path.join(
  here,
  '../../.playwright-browsers/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell',
);

const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
});

await page.goto('http://localhost:3000/sign-in', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('input[type=email]', { timeout: 30000 });
await page.waitForTimeout(2500);
await page.locator('input[type=email]').fill('priya@example.test');
await page.locator('input[type=password]').fill('CustomerPass123!');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.waitForTimeout(4000);
console.log('after signin', page.url());

await page.goto('http://localhost:3000/account/enquiries', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
await page.evaluate(() => document.fonts.ready);
const noThanks = page.getByRole('button', { name: 'No thanks' });
if (await noThanks.count())
  await noThanks
    .first()
    .click()
    .catch(() => {});
await page.screenshot({
  path: path.join(here, 'account-enquiries.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

const link = page.locator('a[href^="/account/enquiries/"]').first();
const href = await link.getAttribute('href');
console.log('detail href', href);
if (href) {
  await page.goto(`http://localhost:3000${href}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.screenshot({
    path: path.join(here, 'account-enquiry-detail.jpg'),
    fullPage: true,
    type: 'jpeg',
    quality: 82,
  });
}

await browser.close();
console.log('shot account enquiries');
