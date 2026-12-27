import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets');
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch();

async function render({ html, width, height, out, file, deviceScaleFactor = 1 }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
  await page.goto(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, type: 'png', fullPage: false });
  if (file) await fs.copyFile(out, file);
  await page.close();
  console.log(`rendered ${out}`);
}

await render({
  html: `file://${path.join(root, 'scripts', 'og-card.html')}`,
  width: 1200,
  height: 630,
  out: path.join(outDir, 'og-image.png'),
});

await render({
  html: `file://${path.join(root, 'scripts', 'icon.html')}`,
  width: 180,
  height: 180,
  out: path.join(outDir, 'apple-touch-icon.png'),
});

await browser.close();
