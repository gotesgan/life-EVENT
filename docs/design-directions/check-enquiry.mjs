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

await page.goto('http://localhost:3000/vendors/zambre-palace', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
await page.getByRole('button', { name: 'Send an enquiry' }).first().click();
await page.waitForTimeout(500);
await page.getByLabel('Full name').fill('Fourth Visitor');
await page.getByLabel('Contact number').fill('9876500003');
await page.getByLabel('Email address').fill('fourth@example.test');
await page.getByLabel('Guests').fill('250');
await page.locator('#enquiry-consent').click();
await page.getByRole('button', { name: 'Send enquiry', exact: true }).click();
await page.waitForTimeout(4000);

const dialog = page.getByRole('dialog');
console.log('dialog:', (await dialog.innerText()).replace(/\n+/g, ' | ').slice(0, 300));
await page.screenshot({ path: path.join(here, 'enquiry-success.jpg'), type: 'jpeg', quality: 82 });

await page.getByRole('button', { name: 'Done' }).click();
await page.waitForTimeout(2500);
console.log('title after reveal:', await page.locator('h1').first().innerText());
console.log('errors:', errors);
await browser.close();
