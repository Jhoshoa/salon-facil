# Videos 9:16 de Mi Evento

Videos de 1080×1920 para TikTok, Reels y Shorts, de unos 40 s y sin audio (la música se pone
en TikTok o CapCut). La app se graba de verdad con Playwright dentro de un celular dibujado
sobre el fondo de marca. Las escenas con personas las genera Higgsfield y no muestran la app,
porque la IA deforma pantallas y textos. Todo se une con ffmpeg.

```
[Gancho IA 4,5 s] → [App real 25–31 s] → [Cierre IA 4 s] → [Tarjeta final 3,5 s]
```

Todo corre contra el entorno **local** (`docker compose up`), nunca contra producción.
`studio.mjs` se niega a grabar con un `PROMO_BASE` que no sea localhost.

## Preparar (una vez)

```bash
cd promo && npm install                       # Playwright 1.60 (usa el Chromium ya instalado)
pip install --user imageio-ffmpeg             # ffmpeg completo para el armado
docker compose exec -T backend npm run prisma:seed:demo-venues   # 12 locales demo con fotos
```

El seed demo carga 12 locales: cholets VIP de El Alto, jardines japoneses, quintas de
Cochabamba y jardines tropicales de Santa Cruz. Trae fotos, precios, catálogo (sonido,
decoración, comida y mobiliario), reseñas, reservas y pagos. Solo agrega datos y se puede
repetir. Los datos están en `backend/prisma/seed-data/demo-venues.ts`. Las fotos van en
`frontend/public/demo/`, que no se versiona: si faltan, se regeneran con el prompt de cada una.

Cuentas (contraseña del seed local):
- `demo.propietario@mievento.test`: dueño de los 12 locales.
- `demo.cliente1@mievento.test` a `demo.cliente4@mievento.test`: clientes.

## Grabar y armar

```bash
docker compose exec -T backend npm run prisma:seed:demo-venues   # datos frescos antes de grabar
node promo/record.mjs quinceanera                # solo la app, unos 30 s
node promo/record.mjs quinceanera --standalone   # con portada y tarjeta final, sin Higgsfield
python3 promo/higgsfield_shots.py                # qué tomas faltan, con prompt y nombre de archivo
python3 promo/assemble.py quinceanera            # MP4 final; marcador donde falte una toma
python3 promo/assemble.py quinceanera --final    # salta las tomas que falten, para publicar
```

Los videos salen en `promo/output/<publico>/mievento-<publico>-9x16.mp4`.

- **Repetir una grabación:** cada grabación crea una reserva (cliente) o aprueba una
  (propietario). Para repetirla igual, primero vuelve a correr el seed demo.
- **Ver tiempos por tramo:** `PROMO_DEBUG=1 node promo/record.mjs <publico>`.
- **Planear tomas nuevas:** `node promo/explore.mjs <cliente|propietario|anonimo> <carpeta> /ruta ...`
  saca capturas a 375×780.

## Públicos

Todo sale de `audiences.json`: el recorrido de la app, los textos, las dos tomas de Higgsfield
y la tarjeta final.

| Público | Recorrido de la app | Gancho |
|---|---|---|
| `quinceanera` | Buscar en El Alto, cholet VIP, sumar decoración y sonido, pedir la fecha | ¿Otra semana buscando salón para los XV? |
| `boda-santa-cruz` | Buscar en el Urubó, jardín tropical, sumar arco y torta, pedir la fecha | ¿La boda soñada y aún sin jardín? |
| `propietario` | Panel, aprobar una solicitud, calendario, ganancias | ¿Las reservas todavía en el cuaderno? |

Para agregar un público, agrega una entrada con `flow: "cliente"` o `"propietario"`.

## Tomas de Higgsfield

- **Modelo:** MAGI-2, 9:16, 5 s, 1080p, sin audio. Cuesta 12,5 créditos por toma.
  `higgsfield_shots.py --json` da cada pedido completo.
- **Dónde guardar cada MP4:** con el nombre que indica `higgsfield_shots.py`, por ejemplo
  `promo/output/propietario/propietario-hook.mp4`.
- **Orden para gastar créditos:** una toma de prueba, después los ganchos y al final los
  cierres. Si una toma sale mal, se repite solo esa.
- **Prompts:** siempre con «no text, no logos, no close-up of any phone screen». En el cierre,
  el celular va «at chest height with the screen facing her», para que se vea sin que la IA
  invente una pantalla.
