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
await page.goto('http://localhost:3000/vendors/zambre-palace', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3500);
await page.evaluate(() => document.fonts.ready);
const noThanks = page.getByRole('button', { name: 'No thanks' });
if (await noThanks.count())
  await noThanks
    .first()
    .click()
    .catch(() => {});
await page.screenshot({
  path: path.join(here, 'profile-desktop.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
await mobile.goto('http://localhost:3000/vendors/zambre-palace', { waitUntil: 'domcontentloaded' });
await mobile.waitForTimeout(3000);
const mobileNoThanks = mobile.getByRole('button', { name: 'No thanks' });
if (await mobileNoThanks.count())
  await mobileNoThanks
    .first()
    .click()
    .catch(() => {});
await mobile.waitForTimeout(500);
await mobile.screenshot({
  path: path.join(here, 'profile-mobile.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

await browser.close();
console.log('shot profile');
