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
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));

await page.goto('http://localhost:3000/track', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);
await page.getByLabel('Reference code').fill('LE-E6Q6C25E');
await page.getByLabel('Email you used').fill('fourth@example.test');
await page.getByRole('button', { name: 'Find my enquiry' }).click();
await page.waitForTimeout(3000);

console.log(
  'result:',
  (await page.locator('main').innerText()).replace(/\n+/g, ' | ').slice(0, 500),
);
await page.screenshot({
  path: path.join(here, 'track-result.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});
console.log('errors:', errors);
await browser.close();
