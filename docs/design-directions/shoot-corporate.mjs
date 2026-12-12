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

for (const [route, name] of [
  ['/corporate-events', 'corporate-events'],
  ['/partner-with-us', 'partner-with-us'],
]) {
  await page.goto(`http://localhost:3000${route}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  await page.evaluate(() => document.fonts.ready);
  const noThanks = page.getByRole('button', { name: 'No thanks' });
  if (await noThanks.count())
    await noThanks
      .first()
      .click()
      .catch(() => {});
  await page.screenshot({
    path: path.join(here, `${name}.jpg`),
    fullPage: true,
    type: 'jpeg',
    quality: 82,
  });
}

await browser.close();
console.log('shot corporate + partner');
