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

await page.goto('http://localhost:3000/account/profile', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(3000);
await page.evaluate(() => document.fonts.ready);
const noThanks = page.getByRole('button', { name: 'No thanks' });
if (await noThanks.count())
  await noThanks
    .first()
    .click()
    .catch(() => {});
await page.screenshot({
  path: path.join(here, 'account-profile.jpg'),
  fullPage: true,
  type: 'jpeg',
  quality: 82,
});

// Exercise the save path: toggle marketing consent, save, then revert.
const checkbox = page.locator('#profile-marketing');
const before = await checkbox.getAttribute('aria-checked');
await checkbox.click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Save changes' }).click();
await page.waitForTimeout(2500);
console.log('save status:', await page.getByRole('status').innerText());
await checkbox.click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Save changes' }).click();
await page.waitForTimeout(2500);
console.log('revert status:', await page.getByRole('status').innerText(), 'was', before);

await browser.close();
