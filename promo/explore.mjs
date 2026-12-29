// Saca capturas a 375x780 de cualquier recorrido, para planear tomas nuevas.
//   node explore.mjs <cliente|propietario|anonimo> <carpeta> /ruta1 /ruta2 ...
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE, login } from './studio.mjs';

const [who, out, ...paths] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const storageState = who === 'anonimo' ? undefined : await login(browser, who);
const ctx = await browser.newContext({ viewport: { width: 375, height: 780 }, locale: 'es-BO', timezoneId: 'America/La_Paz', storageState });
const page = await ctx.newPage();
for (const [i, path] of paths.entries()) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1200);
  const file = join(out, `${String(i + 1).padStart(2, '0')}${path.replace(/[^a-z0-9]+/gi, '-')}`);
  await page.screenshot({ path: `${file}.png`, fullPage: true });
  writeFileSync(`${file}.txt`, await page.locator('body').innerText());
  console.log(file);
}
await browser.close();
