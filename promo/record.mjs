// Graba la app real para un publico de audiences.json, en 9:16 (1080x1920).
//
//   docker compose exec -T backend npm run prisma:seed:demo-venues   # datos demo frescos
//   node record.mjs <publico> [--standalone]
//
// Sin opciones graba solo la app, para que assemble.py la ponga entre las tomas de
// Higgsfield. --standalone le agrega una portada y la tarjeta final, para usarlo sin tomas.
// La grabacion crea una reserva (cliente) o aprueba una (propietario): para repetirla igual,
// vuelve a correr el seed demo.

import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, login, openStudio, outroCard } from './studio.mjs';

const name = process.argv[2];
const standalone = process.argv.includes('--standalone');
const data = JSON.parse(readFileSync(new URL('audiences.json', import.meta.url), 'utf8'));
const audience = data.audiences[name];
if (!audience) throw new Error(`Uso: node record.mjs <${Object.keys(data.audiences).join('|')}> [--standalone]`);
const flow = audience.app;
const out = join(new URL('.', import.meta.url).pathname, 'output', name);
mkdirSync(out, { recursive: true });

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// Un sabado libre dentro de unas seis semanas (las reservas demo caen antes).
function nextFreeSaturday() {
  const d = new Date();
  d.setDate(d.getDate() + 44);
  while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const browser = await launch();
const s = await openStudio(browser, await login(browser, audience.flow), out, `${name}${standalone ? '' : '-app'}`);
const { app, wait } = s;

async function intro(firstPath) {
  await s.card('');
  await s.loadApp(firstPath);
  await s.start();
  if (standalone) {
    await s.card(`<div class="kicker in1">${audience.label}</div>
      <div class="big in1" style="font-size:38px">${flow.intro[1]}</div>
      <div class="lead in2">${flow.intro[2]}</div>`);
    await wait(2600);
  }
  await s.caption(...flow.intro);
  await s.hideCard();
  await wait(1700);
  await s.shot('inicio');
}

async function clientFlow() {
  const date = nextFreeSaturday();
  await intro('/');

  // Buscar: zona, fecha e invitados.
  await s.caption(...flow.searchCaption);
  await s.scrollTo(app.locator('#homeQuery'), { offset: 160 });
  await s.type(app.locator('#homeQuery'), flow.query);
  await s.setValue(app.locator('#homeStartDate'), date);
  await s.type(app.locator('#homeCapacity'), flow.guests);
  await wait(300);
  await s.shot('buscar');
  await s.tap(app.getByRole('button', { name: 'Buscar', exact: true }), { pause: 400 });

  // Resultados.
  const result = app.getByRole('link', { name: new RegExp(escape(flow.venue)) }).first();
  await result.waitFor({ timeout: 20_000 });
  await s.hideFinger();
  await s.caption(...flow.resultsCaption);
  await s.scrollTo(app.getByRole('heading', { name: 'Locales disponibles' }).last(), { offset: 20, ms: 900 });
  await wait(1300);
  await s.shot('resultados');

  // Detalle del local.
  await s.tap(result, { pause: 300 });
  await app.getByRole('heading', { name: flow.venue }).waitFor({ timeout: 20_000 });
  await s.hideFinger();
  await s.imagesLoaded();
  await s.caption(...flow.detailCaption);
  await wait(1600);
  await s.scroll(260, { ms: 1000 });
  await wait(500);
  await s.shot('detalle');

  // Extras del catalogo.
  await s.caption(...flow.itemsCaption);
  const item = (itemName) => app.getByText(itemName, { exact: true }).first()
    .locator('xpath=ancestor::*[.//button[normalize-space()="Agregar"]][1]')
    .getByRole('button', { name: 'Agregar' });
  await s.scrollTo(app.getByText(flow.items[0], { exact: true }).first(), { offset: 200 });
  for (const itemName of flow.items) await s.tap(item(itemName), { pause: 450 });
  await s.shot('extras');

  // Solicitud de reserva.
  await s.caption(...flow.requestCaption);
  await s.tap(app.getByRole('button', { name: 'Solicitar reserva' }).last(), { pause: 500 });
  const sheet = app.getByRole('dialog');
  await s.type(sheet.getByLabel('Tipo de evento'), flow.eventType);
  await s.setValue(sheet.getByLabel('Fecha', { exact: true }), date);
  await s.type(sheet.getByLabel('Invitados'), flow.guests);
  await wait(600);
  await s.shot('solicitud');
  await s.tap(sheet.getByRole('button', { name: 'Enviar solicitud' }), { pause: 500 });
  await s.tap(app.getByRole('button', { name: 'Solicitar', exact: true }), { pause: 900 });

  // Listo: la reserva queda pendiente de aprobacion.
  await s.hideFinger();
  await s.caption(...flow.doneCaption);
  await s.loadApp('/bookings');
  await wait(2000);
  await s.shot('listo');
}

async function ownerFlow() {
  await intro('/dashboard');

  await s.caption(...flow.dashboardCaption);
  await wait(900);
  await s.scroll(220, { ms: 1100 });
  await wait(600);
  await s.shot('panel');

  // Aprobar una solicitud.
  await s.caption(...flow.approveCaption);
  await s.loadApp('/dashboard/bookings');
  const select = app.getByRole('combobox').first();
  await s.tap(select, { pause: 200 });
  await select.selectOption({ label: flow.venue });
  await wait(1200);
  const approve = app.getByRole('button', { name: 'Aprobar', exact: true }).first();
  await s.scrollTo(approve, { offset: 330 });
  await s.tap(approve, { pause: 900 });
  const confirm = app.getByRole('dialog').getByRole('button', { name: /^(Aprobar|Confirmar)/ });
  if (await confirm.count()) await s.tap(confirm.first(), { pause: 1500 });
  await s.hideFinger();
  await wait(1500);
  await s.shot('aprobar');

  // Calendario del mes con reservas.
  await s.caption(...flow.calendarCaption);
  await s.loadApp('/dashboard/calendar');
  const calSelect = app.getByRole('combobox').first();
  await calSelect.selectOption({ label: flow.venue });
  await wait(800);
  const nextMonth = app.getByRole('button', { name: 'Mes siguiente' });
  await s.scrollTo(nextMonth, { offset: 150 });
  await s.tap(nextMonth, { pause: 1600 });
  await s.hideFinger();
  await s.shot('calendario');

  // Ganancias.
  await s.caption(...flow.earningsCaption);
  await s.loadApp('/dashboard/earnings');
  await wait(1500);
  await s.scroll(170, { ms: 1200 });
  await wait(1600);
  await s.shot('ganancias');
}

if (audience.flow === 'cliente') await clientFlow();
else await ownerFlow();

if (standalone) {
  await s.hideFinger();
  await s.card(outroCard(audience.outro));
  await wait(3500);
  await s.shot('final');
}

const result = await s.finish(`mievento-${name}-${standalone ? 'demo' : 'app'}-9x16.webm`);
await browser.close();
console.log(JSON.stringify(result));
