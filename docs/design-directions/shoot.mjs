import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const pageUrl = `file://${path.join(here, 'index.html')}`;

const browser = await chromium.launch({
  executablePath:
    process.env.HOME +
    '/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell',
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
});

await page.goto(pageUrl, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

for (const id of ['a', 'b', 'c']) {
  const section = page.locator(`#${id}`);
  await section.screenshot({ path: path.join(here, `direction-${id}.png`) });
}

await browser.close();
console.log('shot a, b, c');
