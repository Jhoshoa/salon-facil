// Dibuja en PNG 1080x1920 los textos que van sobre las tomas de Higgsfield, con las mismas
// fuentes y estilo que la grabacion de la app. Lo llama assemble.py.
//
//   node render-cards.mjs <publico> <carpeta>
//
// Genera <publico>-hook.png y <publico>-payoff.png (texto arriba, fondo transparente),
// <publico>-outro.png (tarjeta final) y, para armar sin tomas todavia,
// <publico>-placeholder-hook.png / -payoff.png.

import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STAGE, outroCard } from './studio.mjs';

const [name, out] = process.argv.slice(2);
if (!name || !out) throw new Error('Uso: node render-cards.mjs <publico> <carpeta>');
const audience = JSON.parse(readFileSync(new URL('audiences.json', import.meta.url), 'utf8')).audiences[name];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 1080 / 405 });
await page.setContent(STAGE);
await page.evaluate(() => document.fonts.ready);
// Sin celular ni dedo: solo el texto, con una sombra arriba para que se lea sobre el video.
// El fondo transparente tiene que ir en html y en body: si no, tapa la toma.
await page.addStyleTag({
  content: `#phone,#finger{display:none}
    html.overlay,body.overlay{background:transparent!important;background-image:none!important}
    body.overlay::before{content:"";position:absolute;inset:0 0 auto 0;height:320px;background:linear-gradient(rgba(16,32,47,.78),rgba(16,32,47,.42) 55%,transparent)}
    body.overlay #caption{top:46px}
    body.overlay #title{font-size:31px;line-height:1.06;text-shadow:0 2px 12px rgba(0,0,0,.35)}
    #caption.swap{animation:none}`,
});

const shot = (file, transparent) => page.screenshot({ path: join(out, file), omitBackground: transparent });
const overlay = (on) => page.evaluate((v) => ['body', 'html'].forEach((t) => document.querySelector(t).classList.toggle('overlay', v)), on);

for (const key of ['hook', 'payoff']) {
  const [tag, title, sub] = audience.shots[key].caption;
  await overlay(true);
  await page.evaluate(([a, b, c]) => promo.caption(a, b, c), [tag, title, sub]);
  await shot(`${name}-${key}.png`, true);

  // Marcador: la escena descrita en vez del video, para revisar el armado sin gastar creditos.
  await overlay(false);
  // Solo un aviso corto en espanol: el prompt en ingles no debe verse en el video.
  const label = key === 'hook' ? 'Escena del gancho' : 'Escena del cierre';
  await page.evaluate((l) => promo.card(`<div class="kicker">${l}</div><div class="lead">Aquí va la toma de Higgsfield</div>`), label);
  await page.evaluate(() => promo.caption('', '', ''));
  await page.waitForTimeout(450);
  await shot(`${name}-placeholder-${key}.png`, false);
  await page.evaluate(() => promo.hideCard());
  await page.waitForTimeout(450);
}

await page.evaluate((html) => promo.card(html), outroCard(audience.outro).replaceAll(/ in\d/g, ''));
await page.waitForTimeout(400);
await shot(`${name}-outro.png`, false);
await browser.close();
