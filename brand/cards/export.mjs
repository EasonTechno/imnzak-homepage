import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const here = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(here, 'cards.html');
const outDir = path.join(here, 'export');
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1360, height: 900 },
  deviceScaleFactor: 1,
});
await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);

const ids = await page.$$eval('.readme-card', (els) => els.map((el) => el.id));
for (const id of ids) {
  const slug = id.replace(/^card-/, '');
  const el = page.locator(`#${id}`);
  await el.screenshot({ path: path.join(outDir, `${slug}.png`), type: 'png' });
  console.log(`exported ${slug}.png`);
}

// overview contact sheet (2 columns, full cards)
const overviewHtml = path.join(outDir, '_overview.html');
await fs.writeFile(
  overviewHtml,
  `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box} html,body{margin:0;background:#e9e6dd;font-family:system-ui}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:32px;width:1280px}
  .cell{border-radius:24px;overflow:hidden;box-shadow:0 18px 40px -24px rgba(0,0,0,.35);background:#fbf9f3}
  .cell img{display:block;width:100%;height:auto}
</style></head><body><div class="grid">${ids
    .map((id) => {
      const slug = id.replace(/^card-/, '');
      return `<div class="cell"><img src="./${slug}.png" alt="${slug}"></div>`;
    })
    .join('')}</div></body></html>`
);
const overview = await browser.newPage({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 1,
});
await overview.goto(`file://${overviewHtml}`, { waitUntil: 'networkidle' });
await overview.waitForTimeout(500);
await overview.screenshot({ path: path.join(outDir, 'overview.png'), type: 'png', fullPage: true });
await fs.rm(overviewHtml, { force: true });
console.log('exported overview.png');

await browser.close();
