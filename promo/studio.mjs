// Estudio de grabacion de los videos 9:16 (1080x1920) de Mi Evento.
//
// La app corre dentro de un celular dibujado sobre el fondo de marca, con textos arriba
// (lejos de los botones de TikTok) y un dedo que marca cada toque. Los cuadros salen del
// screencast de Chromium y se codifican a WebM a 30 fps constantes.
//
// Solo contra el entorno local (docker compose up): los guiones crean reservas y cambian datos.

import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const BASE = process.env.PROMO_BASE ?? 'http://localhost:3000';
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  throw new Error(`PROMO_BASE=${BASE}: los videos se graban solo contra el entorno local.`);
}

// Cuentas demo de backend/prisma/seed-demo-venues.ts (contrasena del seed local).
export const ACCOUNTS = {
  cliente: { email: 'demo.cliente1@mievento.test', password: process.env.PROMO_PASSWORD ?? 'Password123!' },
  propietario: { email: 'demo.propietario@mievento.test', password: process.env.PROMO_PASSWORD ?? 'Password123!' },
};

const here = new URL('.', import.meta.url);
const asset = (path) => readFileSync(new URL(path, here));
const font = (file) => asset(`../frontend/src/app/fonts/${file}`).toString('base64');
export const LOGO = `data:image/png;base64,${asset('../frontend/src/app/apple-icon.png').toString('base64')}`;

// Pantalla del celular: la app se ve a 375 px de ancho, como en un telefono real.
const SCREEN_W = 375;
const SCREEN_H = 780;
const SCALE = 0.66;

export const STAGE = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<style>
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font('fraunces/fraunces-variable.woff2')}) format("woff2");font-weight:100 900;}
@font-face{font-family:Fraunces;font-style:italic;src:url(data:font/woff2;base64,${font('fraunces/fraunces-italic-variable.woff2')}) format("woff2");font-weight:100 900;}
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font('inter/inter-variable.woff2')}) format("woff2");font-weight:100 900;}
:root{--ink:#10202F;--navy:#1E3A5F;--gold:#C9A227;--gold-soft:#E7CB6B;--paper:#F7F4EC;}
*{box-sizing:border-box;margin:0}
html,body{width:405px;height:720px;overflow:hidden;background:var(--navy);font-family:Inter,sans-serif;color:#fff}
body{background-image:radial-gradient(120% 70% at 50% 0%,rgba(201,162,39,.22),transparent 60%),repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 1px,transparent 1px 13px)}
#caption{position:absolute;left:0;right:0;top:30px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 24px;text-align:center}
#tag{font:600 9.5px Inter;letter-spacing:.2em;text-transform:uppercase;color:var(--ink);background:var(--gold);padding:4px 10px}
#title{font:600 25px/1.08 Fraunces;letter-spacing:-.01em}
#title em{font-style:italic;color:var(--gold-soft)}
#sub{font:500 12.5px/1.4 Inter;color:rgba(255,255,255,.85);max-width:330px}
.swap{animation:pop .45s cubic-bezier(.2,1.3,.4,1) both}
@keyframes pop{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#phone{position:absolute;left:50%;top:158px;transform:translateX(-50%);width:${SCREEN_W * SCALE + 16}px;height:${SCREEN_H * SCALE + 16}px;
  background:var(--ink);border-radius:36px;padding:8px;box-shadow:0 22px 50px rgba(0,0,0,.45),0 0 0 1.5px rgba(201,162,39,.55)}
#screen{width:${SCREEN_W * SCALE}px;height:${SCREEN_H * SCALE}px;border-radius:29px;overflow:clip;position:relative;background:#fff}
#app{width:${SCREEN_W}px;height:${SCREEN_H}px;border:0;transform:scale(${SCALE});transform-origin:0 0;transition:opacity .28s}
#notch{position:absolute;top:7px;left:50%;transform:translateX(-50%);width:74px;height:20px;border-radius:12px;background:var(--ink);z-index:3}
#finger{position:absolute;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:rgba(255,255,255,.6);
  border:2.5px solid var(--gold);box-shadow:0 3px 10px rgba(0,0,0,.3);z-index:20;opacity:0;transition:opacity .25s,transform .12s;pointer-events:none}
#finger.down{transform:scale(.78)}
.ripple{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid var(--gold);z-index:19;pointer-events:none;animation:rip .55s ease-out forwards}
@keyframes rip{from{opacity:1;transform:scale(.6)}to{opacity:0;transform:scale(2.6)}}
#card{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px;
  background:inherit;background-color:var(--navy);transition:opacity .35s}
#card.hidden{opacity:0;pointer-events:none}
.logo{width:78px;height:78px}
.brand{font:italic 500 22px Fraunces;margin-top:8px;color:#fff}
.big{font:600 36px/1.04 Fraunces;letter-spacing:-.015em}
.big em{font-style:italic;color:var(--gold-soft)}
.lead{font:500 15px/1.45 Inter;margin-top:16px;color:rgba(255,255,255,.9)}
.cta{margin-top:26px;font:600 15px Inter;letter-spacing:.04em;color:var(--ink);background:var(--gold);padding:15px 26px}
.fine{margin-top:12px;font:500 12px Inter;opacity:.85}
.url{margin-top:22px;font:600 14px Inter;letter-spacing:.06em;color:var(--gold-soft);border-top:1px solid rgba(201,162,39,.6);padding-top:10px}
.kicker{font:600 11px Inter;letter-spacing:.22em;text-transform:uppercase;color:var(--ink);background:var(--gold);padding:6px 13px;margin-bottom:18px}
.in1{animation:pop .5s .05s cubic-bezier(.2,1.3,.4,1) both}.in2{animation:pop .5s .35s cubic-bezier(.2,1.3,.4,1) both}.in3{animation:pop .5s .7s cubic-bezier(.2,1.3,.4,1) both}.in4{animation:pop .5s 1s cubic-bezier(.2,1.3,.4,1) both}
</style></head><body>
<div id="caption"><div id="tag"></div><div id="title"></div><div id="sub"></div></div>
<div id="phone"><div id="notch"></div><div id="screen"><iframe id="app" src="about:blank"></iframe></div></div>
<div id="finger"></div>
<div id="card" class="hidden"></div>
<script>
window.promo = {
  caption(tag, title, sub) {
    const c = document.getElementById("caption");
    c.classList.remove("swap"); void c.offsetWidth;
    document.getElementById("tag").textContent = tag;
    document.getElementById("tag").style.display = tag ? "" : "none";
    document.getElementById("title").innerHTML = title;
    document.getElementById("sub").textContent = sub || "";
    c.classList.add("swap");
  },
  finger(x, y, visible) {
    const f = document.getElementById("finger");
    f.style.left = x + "px"; f.style.top = y + "px"; f.style.opacity = visible ? 1 : 0;
  },
  fingerTransition(ms) { document.getElementById("finger").style.transition = "opacity .25s, transform .12s, left " + ms + "ms cubic-bezier(.45,0,.2,1), top " + ms + "ms cubic-bezier(.45,0,.2,1)"; },
  press(x, y) {
    const f = document.getElementById("finger");
    f.classList.add("down"); setTimeout(() => f.classList.remove("down"), 160);
    const r = document.createElement("div"); r.className = "ripple"; r.style.left = x + "px"; r.style.top = y + "px";
    document.body.appendChild(r); setTimeout(() => r.remove(), 700);
  },
  card(html) { const c = document.getElementById("card"); c.innerHTML = html; c.classList.remove("hidden"); },
  hideCard() { document.getElementById("card").classList.add("hidden"); },
  fade(on) { document.getElementById("app").style.opacity = on ? 1 : 0; },
};
</script></body></html>`;

// Tarjeta final; {{TITLE}} y {{OFFER}} salen de audiences.json.
export const outroCard = ({ title, offer, fine }) => `<img class="logo in1" src="${LOGO}">
  <div class="brand in1">Mi Evento</div>
  <div class="big in2" style="font-size:33px;margin-top:24px">${title}</div>
  <div class="cta in3">${offer}</div>
  <div class="fine in3">${fine}</div>
  <div class="url in4">mievento.com.bo</div>`;

const ffmpegPath = () => {
  const root = join(homedir(), '.cache/ms-playwright');
  return join(root, readdirSync(root).find((d) => d.startsWith('ffmpeg-')), 'ffmpeg-linux');
};

// Entra una vez y devuelve la sesion, para no grabar el login.
export async function login(browser, who) {
  const account = ACCOUNTS[who];
  const ctx = await browser.newContext({ viewport: { width: SCREEN_W, height: SCREEN_H }, locale: 'es-BO', timezoneId: 'America/La_Paz' });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/login`);
  await p.getByPlaceholder('tu@email.com').fill(account.email);
  await p.getByPlaceholder('Tu contrasena').fill(account.password);
  await p.getByRole('button', { name: 'Iniciar sesion', exact: true }).click();
  await p.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 20_000 });
  const state = await ctx.storageState();
  await ctx.close();
  return state;
}

export async function launch() {
  // Sin esta opcion el screencast entrega cuadros a tamaño CSS (405x720), no 1080x1920.
  return chromium.launch({ args: [`--force-device-scale-factor=${1080 / 405}`, '--lang=es-419'] });
}

// Abre un escenario nuevo; `out` recibe el video, las capturas clave y los cuadros.
export async function openStudio(browser, storageState, out, name) {
  const framesDir = join(out, `frames-${name}`);
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 405, height: 720 },
    deviceScaleFactor: 1080 / 405,
    locale: 'es-BO',
    timezoneId: 'America/La_Paz',
    storageState,
    serviceWorkers: 'block',
  });
  // El escenario se sirve en el mismo origen que la app: asi el iframe comparte la sesion.
  await context.route(`${BASE}/__promo/stage`, (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: STAGE }));
  const page = await context.newPage();
  await page.goto(`${BASE}/__promo/stage`);
  const app = page.frameLocator('#app');
  const wait = (ms) => page.waitForTimeout(ms);

  const cdp = await context.newCDPSession(page);
  const frames = [];
  let recording = false;
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    if (recording) {
      const file = join(framesDir, `${String(frames.length).padStart(5, '0')}.jpg`);
      writeFileSync(file, Buffer.from(data, 'base64'));
      frames.push({ file, t: metadata.timestamp });
    }
    await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });

  let fingerAt = { x: 202, y: 600 };
  let fingerShown = false;
  const shots = [];
  let started = 0;

  const s = {
    page,
    app,
    wait,
    // El documento de la app (el iframe #app), no otros iframes que la app pueda tener dentro.
    frame: async () => (await page.locator('#app').elementHandle()).contentFrame(),

    async loadApp(path, { ready } = {}) {
      await page.evaluate(() => promo.fade(false));
      await wait(280);
      await page.evaluate((src) => (document.getElementById('app').src = src), `${BASE}${path}`);
      await page.waitForFunction(() => {
        const doc = document.getElementById('app').contentDocument;
        return doc && doc.readyState === 'complete' && doc.body && doc.body.innerText.trim().length > 40;
      }, null, { timeout: 30_000 });
      if (ready) await ready.waitFor({ timeout: 20_000 });
      await s.imagesLoaded();
      await wait(250);
      await page.evaluate(() => promo.fade(true));
      await wait(300);
    },

    // Espera a que las fotos visibles terminen de cargar, para no grabar huecos grises.
    async imagesLoaded() {
      const t = Date.now();
      const frame = await s.frame();
      const pending = () => [...document.images]
        .filter((img) => { const r = img.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0; })
        .filter((img) => !(img.complete && img.naturalWidth > 0));
      await frame.waitForFunction((fn) => new Function(`return (${fn})()`)().length === 0, pending.toString(), { timeout: 6_000 }).catch(async () => {
        if (process.env.PROMO_DEBUG) console.error('   fotos sin cargar:', await frame.evaluate((fn) => new Function(`return (${fn})()`)().map((i) => i.currentSrc || i.src), pending.toString()));
      });
      if (process.env.PROMO_DEBUG && Date.now() - t > 800) console.error(`   fotos: ${Date.now() - t} ms`);
    },

    caption: (tag, title, sub) => page.evaluate(([a, b, c]) => promo.caption(a, b, c), [tag, title, sub]),
    card: (html) => page.evaluate((h) => promo.card(h), html),
    hideCard: () => page.evaluate(() => promo.hideCard()),

    async moveFinger(x, y) {
      const distance = Math.hypot(x - fingerAt.x, y - fingerAt.y);
      const travel = fingerShown ? Math.min(480, 200 + distance * 0.9) : 0;
      await page.evaluate((ms) => promo.fingerTransition(ms), travel);
      await page.evaluate(([px, py]) => promo.finger(px, py, true), [x, y]);
      fingerShown = true;
      fingerAt = { x, y };
      await wait(travel + 140);
    },

    async tap(locator, { pause = 350 } = {}) {
      await locator.waitFor({ state: 'visible', timeout: 20_000 });
      await locator.scrollIntoViewIfNeeded();
      await wait(150);
      const box = await locator.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await s.moveFinger(x, y);
      await page.evaluate(([px, py]) => promo.press(px, py), [x, y]);
      await locator.click();
      await wait(pause);
    },

    async hideFinger() {
      fingerShown = false;
      await page.evaluate(([x, y]) => promo.finger(x, y, false), [fingerAt.x, fingerAt.y]);
    },

    // Escribe letra por letra. Lo que ya tenia el campo se selecciona para que la primera tecla
    // lo reemplace (un numero "100" + "300" quedaria "100300"); vaciarlo antes mostraria por un
    // instante el error de campo obligatorio.
    async type(locator, text, { clear = true } = {}) {
      await s.tap(locator, { pause: 150 });
      if (clear) await locator.selectText().catch(() => locator.fill(''));
      for (const ch of String(text)) {
        if (/^[\x21-\x7e]$/.test(ch)) await locator.press(ch);
        else await locator.pressSequentially(ch);
        await wait(55);
      }
    },

    // Los campos de fecha y hora no se escriben bien tecla a tecla en todos los idiomas:
    // se toca el campo y se pone el valor.
    async setValue(locator, value, { pause = 500 } = {}) {
      await s.tap(locator, { pause: 200 });
      await locator.fill(value);
      await locator.blur().catch(() => {});
      await wait(pause);
    },

    // Desplazamiento suave dentro de la app (la pagina o el elemento con scroll bajo el centro).
    async scroll(dy, { ms = 1000 } = {}) {
      await (await s.frame()).evaluate(([d]) => {
        let el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
        while (el && el !== document.body) {
          const oy = getComputedStyle(el).overflowY;
          if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 10) break;
          el = el.parentElement;
        }
        if (!el || el === document.body) el = document.scrollingElement;
        el.scrollBy({ top: d, behavior: 'smooth' });
      }, [dy]);
      await wait(ms);
      await s.imagesLoaded();
    },

    // Lleva un elemento a la parte de arriba de la pantalla con un desplazamiento suave.
    async scrollTo(locator, { offset = 90, ms = 1100 } = {}) {
      await locator.waitFor({ state: 'attached', timeout: 20_000 });
      const top = await locator.evaluate((el) => el.getBoundingClientRect().top);
      await s.scroll(top - offset, { ms });
    },

    async shot(label) {
      const path = join(out, `key-${name}-${String(shots.length + 1).padStart(2, '0')}-${label}.png`);
      await page.screenshot({ path });
      shots.push(path);
      if (process.env.PROMO_DEBUG) console.error(`${((Date.now() - started) / 1000).toFixed(1)} s  ${label}`);
    },

    async start() {
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
      recording = true;
      started = Date.now();
    },

    // Detiene la captura y codifica a 30 fps constantes.
    async finish(videoName) {
      recording = false;
      await cdp.send('Page.stopScreencast');
      const seconds = (Date.now() - started) / 1000;
      await context.close();
      const FPS = 30;
      const t0 = frames[0].t;
      const total = Math.ceil((frames.at(-1).t - t0 + 0.5) * FPS);
      const videoPath = join(out, videoName);
      const ff = spawn(ffmpegPath(), [
        '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', 'pipe:0',
        '-c:v', 'libvpx', '-b:v', '10M', '-crf', '4', '-qmin', '0', '-qmax', '24', '-deadline', 'good', '-cpu-used', '1', '-auto-alt-ref', '0',
        '-pix_fmt', 'yuv420p', videoPath,
      ], { stdio: ['pipe', 'ignore', 'inherit'] });
      let cursor = 0;
      for (let i = 0; i < total; i++) {
        const t = t0 + i / FPS;
        while (cursor + 1 < frames.length && frames[cursor + 1].t <= t) cursor++;
        if (!ff.stdin.write(readFileSync(frames[cursor].file))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end();
      await new Promise((resolve, reject) => ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`)))));
      // En discos NTFS el borrado a veces falla: los cuadros sobrantes no importan.
      try { rmSync(framesDir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
      return { video: videoPath, seconds: Number(seconds.toFixed(1)), keyShots: shots };
    },
  };
  await s.caption('', '', '');
  return s;
}
