// Locales demo para el entorno local y para grabar los videos promocionales (promo/).
// Nunca se cargan en produccion: seed-demo-venues.ts se niega a correr contra una base que no
// sea local.
//
// Las fotos son generadas con IA (Higgsfield, modelo nano_banana_3, 4:3) a partir del `prompt` de
// cada una y viven en frontend/public/demo/ (no se versionan). Si faltan, se regeneran con el
// mismo prompt y se guardan con el nombre de `file`. Ninguna muestra texto, letreros ni marcas.

export const PHOTO_STYLE =
  'Realistic professional venue photography, wide angle, sharp, natural colors. No people, no text, no signs, no logos, no lettering anywhere.';

export type DemoPhoto = { file: string; alt: string; prompt: string };

export type DemoRentalItem = {
  name: string;
  category: string;
  description: string;
  photo?: string; // archivo en frontend/public/demo/catalogo/
  price?: number; // sin precio = incluido
  unit?: string;
  stock?: number;
};

export type DemoVenue = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  address: string;
  district: string;
  departamento: 'LA_PAZ' | 'COCHABAMBA' | 'SANTA_CRUZ';
  latitude: number;
  longitude: number;
  capacityMin: number;
  capacityMax: number;
  squareMeters: number;
  spaceType: string;
  uses: string[]; // el primero es el principal
  amenities: string[];
  priceBase: number;
  priceWeekend: number;
  depositPercentage: number;
  featured?: boolean;
  instantBooking?: boolean;
  rating: number; // promedio de las resenas demo
  photos: DemoPhoto[];
  rentalItems: DemoRentalItem[];
};

// Catalogo compartido: sonido, decoracion, comida y mobiliario. Cada local toma una parte.
export const DEMO_CATALOG_PHOTOS: DemoPhoto[] = [
  {
    file: 'sonido-dj.jpg',
    alt: 'Equipo de sonido y DJ',
    prompt:
      'Professional event sound equipment set up on the corner of an empty event hall dance floor: two tall line-array speakers on stands, a subwoofer, a DJ booth with mixer and laptop, two wireless microphones on a stand, colorful moving-head stage lights, soft haze. Realistic product photography, dark background with purple and blue lights. No text, no logos, no brand names, no lettering.',
  },
  {
    file: 'pista-led.jpg',
    alt: 'Pista de baile LED',
    prompt:
      'Illuminated LED dance floor with glowing white and gold tiles in the middle of a dark elegant event hall, a mirror disco ball above, moving-head lights making beams in light haze, empty, ready for a party.',
  },
  {
    file: 'arco-flores.jpg',
    alt: 'Arco de flores para ceremonia',
    prompt:
      'Wedding ceremony floral arch made of white roses, pink peonies and eucalyptus, standing on a light wooden platform with a white aisle runner and rose petals, soft daylight, clean background of a garden.',
  },
  {
    file: 'globos-quince.jpg',
    alt: 'Decoracion con globos para quinceanera',
    prompt:
      'Elegant sweet fifteen party decoration: an organic balloon garland in blush pink, gold and white framing a round backdrop with fresh flowers, a white cylinder dessert table with a three-tier cake and candles, warm lights, inside an event hall.',
  },
  {
    file: 'buffet-criollo.jpg',
    alt: 'Buffet de comida boliviana',
    prompt:
      'Catering buffet table for a Bolivian celebration: silver chafing dishes with picante de pollo, roasted pork, white rice, potatoes and chuno, fresh salads, llajua sauce in clay bowls, white linen and small flower arrangements, warm light, appetizing food photography.',
  },
  {
    file: 'mesa-torta.jpg',
    alt: 'Mesa de postres y torta',
    prompt:
      'Wedding dessert table with a four-tier white and gold cake decorated with fresh flowers, macarons, cupcakes and mini desserts on glass stands, gold candelabra, white draped backdrop with fairy lights.',
  },
  {
    file: 'sillas-tiffany.jpg',
    alt: 'Mesas redondas con sillas tiffany',
    prompt:
      'Round banquet table set for ten with an ivory tablecloth, gold charger plates, crystal glasses, folded napkins and a low flower centerpiece, surrounded by gold tiffany chiavari chairs with white cushions, inside an elegant event hall, soft lights.',
  },
  {
    file: 'iluminacion-truss.jpg',
    alt: 'Iluminacion de escenario',
    prompt:
      'Small event stage with an aluminum lighting truss frame, warm wash lights, moving heads and a starry LED curtain backdrop, light haze, empty stage ready for a band, dark event hall.',
  },
  {
    file: 'mozos-servicio.jpg',
    alt: 'Servicio de meseros',
    prompt:
      'Close-up of an elegant serving station at an event: silver trays with champagne flutes and canapes on a white linen side table, white gloves, napkins neatly folded, blurred decorated event hall in the background, no faces.',
  },
];

const sonido = (price: number): DemoRentalItem => ({
  name: 'Sonido profesional con DJ',
  category: 'Sonido e iluminacion',
  description: 'Parlantes line array, subwoofer, consola, dos microfonos inalambricos y DJ por 6 horas.',
  photo: 'sonido-dj.jpg',
  price,
  unit: 'evento',
  stock: 1,
});
const pistaLed = (price: number): DemoRentalItem => ({
  name: 'Pista de baile LED',
  category: 'Sonido e iluminacion',
  description: 'Pista iluminada de 6 x 6 m con bola de espejos y luces robóticas.',
  photo: 'pista-led.jpg',
  price,
  unit: 'evento',
  stock: 1,
});
const truss = (price: number): DemoRentalItem => ({
  name: 'Escenario con iluminacion',
  category: 'Sonido e iluminacion',
  description: 'Estructura truss, luces calidas, cabezas moviles y cortina de estrellas LED.',
  photo: 'iluminacion-truss.jpg',
  price,
  unit: 'evento',
  stock: 1,
});
const arco = (price: number): DemoRentalItem => ({
  name: 'Arco de flores naturales',
  category: 'Decoracion',
  description: 'Arco para ceremonia con rosas, peonias y eucalipto, alfombra y petalos.',
  photo: 'arco-flores.jpg',
  price,
  unit: 'evento',
  stock: 2,
});
const globos = (price: number): DemoRentalItem => ({
  name: 'Decoracion quinceanera',
  category: 'Decoracion',
  description: 'Guirnalda de globos, fondo redondo con flores y mesa de torta en los colores que elijas.',
  photo: 'globos-quince.jpg',
  price,
  unit: 'evento',
  stock: 1,
});
const buffet = (price: number): DemoRentalItem => ({
  name: 'Buffet criollo',
  category: 'Comida y bebida',
  description: 'Picante de pollo, chancho al horno, arroz, papas, chuño, ensaladas y llajua.',
  photo: 'buffet-criollo.jpg',
  price,
  unit: 'persona',
  stock: 800,
});
const torta = (price: number): DemoRentalItem => ({
  name: 'Mesa de postres y torta',
  category: 'Comida y bebida',
  description: 'Torta de cuatro pisos, cupcakes, macarons y mini postres para 150 personas.',
  photo: 'mesa-torta.jpg',
  price,
  unit: 'evento',
  stock: 1,
});
const meseros = (price: number): DemoRentalItem => ({
  name: 'Meseros',
  category: 'Personal',
  description: 'Mesero uniformado por 6 horas. Se recomienda uno cada 15 invitados.',
  photo: 'mozos-servicio.jpg',
  price,
  unit: 'mesero',
  stock: 20,
});
const sillas = (price?: number): DemoRentalItem => ({
  name: 'Mesa redonda con 10 sillas tiffany',
  category: 'Mobiliario',
  description: 'Mantel, platos de base dorados, cristaleria y centro de mesa bajo.',
  photo: 'sillas-tiffany.jpg',
  price,
  unit: 'mesa',
  stock: 40,
});

const cholet = (scene: string) =>
  `Interior of a futuristic neo-Andean "cholet" event hall in El Alto, Bolivia: ${scene}. Angular geometric ceiling shapes outlined with neon LED strips, mirrored glass panels in gold, turquoise and purple, hundreds of small spotlights, glossy marble floor. ${PHOTO_STYLE}`;

export const DEMO_VENUES: DemoVenue[] = [
  // ---------------------------------------------------------------- La Paz y El Alto
  {
    name: 'Salón Cóndor de Cristal',
    slug: 'salon-condor-de-cristal-ciudad-satelite',
    shortDescription: 'Cholet VIP de cinco pisos con pista LED y techo de espejos.',
    description:
      'Uno de los cholets más vistosos de El Alto, en Ciudad Satélite. Salón principal a doble altura con techo de espejos, luces LED que cambian de color y escenario para orquesta. Ideal para matrimonios, prestes y quinceañeras grandes. Cocina industrial, ascensor y parqueo vigilado.',
    address: 'Av. Satélite 1520, frente a la plaza Juana Azurduy',
    district: 'Ciudad Satélite',
    departamento: 'LA_PAZ',
    latitude: -16.5302,
    longitude: -68.1741,
    capacityMin: 200,
    capacityMax: 800,
    squareMeters: 1400,
    spaceType: 'EVENT_HALL',
    uses: ['WEDDING', 'PRIVATE_PARTY', 'BIRTHDAY', 'GRADUATION'],
    amenities: ['stage', 'dance-floor', 'sound-system', 'professional-lighting', 'kitchen', 'elevator', 'security', 'private-parking', 'tables-chairs', 'tableware', 'waiters', 'bathrooms', 'backup-generator', 'led-screen'],
    priceBase: 9500,
    priceWeekend: 14000,
    depositPercentage: 30,
    featured: true,
    rating: 4.8,
    photos: [
      { file: 'condor-cristal-1.jpg', alt: 'Salón principal decorado para matrimonio', prompt: cholet('grand double-height ballroom set for a wedding with round tables, white tablecloths, gold chiavari chairs and tall white flower centerpieces, a stage at the back') },
      { file: 'condor-cristal-2.jpg', alt: 'Pista de baile y escenario', prompt: cholet('wide view of the illuminated dance floor in front of a large stage with an LED video wall showing abstract colors, balconies on both sides with glass railings') },
      { file: 'condor-cristal-3.jpg', alt: 'Fachada del cholet', prompt: 'Exterior facade of a colorful five-story neo-Andean "cholet" building in El Alto, Bolivia, futuristic angular shapes in turquoise, silver and gold glass, chrome details like a robot, between plain red-brick buildings, clear blue Andean sky, snow-capped mountain in the far distance. Realistic architectural photography. No text, no signs, no logos, no lettering anywhere, no characters.' },
    ],
    rentalItems: [sonido(2500), pistaLed(1800), truss(1500), globos(1200), buffet(65), meseros(150), sillas()],
  },
  {
    name: 'Gran Salón Illimani Dorado',
    slug: 'gran-salon-illimani-dorado-16-de-julio',
    shortDescription: 'Salón de lujo en tonos dorado y morado para prestes y quinceañeras.',
    description:
      'Salón de dos niveles en la zona 16 de Julio de El Alto, con columnas doradas, lámparas de cristal y luces moradas. Tiene camerino para la quinceañera o los novios, barra de bebidas y espacio para la banda. Trabajamos con fraternidades y familias desde hace 12 años.',
    address: 'Av. Alfonso Ugarte 880, zona 16 de Julio',
    district: '16 de Julio',
    departamento: 'LA_PAZ',
    latitude: -16.4979,
    longitude: -68.1703,
    capacityMin: 150,
    capacityMax: 500,
    squareMeters: 900,
    spaceType: 'EVENT_HALL',
    uses: ['BIRTHDAY', 'WEDDING', 'PRIVATE_PARTY'],
    amenities: ['stage', 'dance-floor', 'sound-system', 'professional-lighting', 'bar', 'dressing-room', 'kitchen', 'tables-chairs', 'security', 'bathrooms', 'decoration'],
    priceBase: 6500,
    priceWeekend: 9000,
    depositPercentage: 30,
    rating: 4.6,
    photos: [
      { file: 'illimani-dorado-1.jpg', alt: 'Salón decorado para quinceañera', prompt: cholet('ballroom decorated for a sweet fifteen party in gold and purple, a princess-style chair on a small stage with a balloon garland backdrop, round tables with purple tablecloths and gold chairs') },
      { file: 'illimani-dorado-2.jpg', alt: 'Barra y segundo nivel', prompt: cholet('a long illuminated bar with glass shelves on the ground floor and a mezzanine balcony above with gold railings, purple and gold LED lights') },
      { file: 'illimani-dorado-3.jpg', alt: 'Entrada con escalera dorada', prompt: cholet('entrance hall with a wide staircase with gold railings and a crystal chandelier, mirrored walls, red carpet') },
    ],
    rentalItems: [sonido(2200), pistaLed(1500), globos(1100), torta(1400), buffet(55), meseros(140)],
  },
  {
    name: 'Jardín Japonés Sakura',
    slug: 'jardin-japones-sakura-mallasa',
    shortDescription: 'Jardín japonés con laguna y puente rojo, al pie del Valle de la Luna.',
    description:
      'Un rincón tranquilo en Mallasa: laguna con carpas koi, puente rojo, cerezos y faroles de piedra. Las ceremonias se hacen frente a la laguna y la recepción en el salón de madera con vista al jardín. Perfecto para matrimonios civiles, pedidas de mano y sesiones de fotos.',
    address: 'Calle 3 de Mallasa 45, camino al Valle de la Luna',
    district: 'Mallasa',
    departamento: 'LA_PAZ',
    latitude: -16.5674,
    longitude: -68.0889,
    capacityMin: 40,
    capacityMax: 180,
    squareMeters: 2500,
    spaceType: 'GARDEN',
    uses: ['WEDDING', 'PHOTO_SHOOT', 'PRIVATE_PARTY'],
    amenities: ['garden', 'natural-light', 'tables-chairs', 'external-catering', 'car-parking', 'bathrooms', 'event-coordinator', 'decoration'],
    priceBase: 5500,
    priceWeekend: 7500,
    depositPercentage: 40,
    featured: true,
    rating: 4.9,
    photos: [
      { file: 'sakura-1.jpg', alt: 'Ceremonia frente a la laguna', prompt: 'Japanese garden event venue in the southern valley of La Paz, Bolivia, dry Andean hills in the background: koi pond with a red arched wooden bridge, stone lanterns, manicured pine trees and pink cherry blossoms, raked gravel paths, a white wedding ceremony set up with rows of white chairs and a floral arch facing the pond, golden hour light. Realistic professional venue photography. No text, no signs, no logos, no lettering.' },
      { file: 'sakura-2.jpg', alt: 'Salón de madera con vista al jardín', prompt: `Inside a Japanese-style wooden pavilion with open shoji sliding doors facing a garden with cherry blossoms and a pond, long banquet tables with white linen, low floral centerpieces and paper lanterns hanging, warm evening light, La Paz Bolivia. ${PHOTO_STYLE}` },
      { file: 'sakura-3.jpg', alt: 'Puente rojo y faroles de noche', prompt: `Japanese garden at night: a red wooden bridge over a koi pond lit by stone lanterns and warm string lights, cherry blossom trees softly illuminated, a small cocktail setup with high tables and white covers near the water. ${PHOTO_STYLE}` },
    ],
    rentalItems: [arco(1600), sillas(90), torta(1300), meseros(150), sonido(1800)],
  },
  {
    name: 'Salón Cristal Sopocachi',
    slug: 'salon-cristal-sopocachi',
    shortDescription: 'Salón clásico con lámparas de cristal, a pasos de la plaza Avaroa.',
    description:
      'Salón elegante en una casona renovada de Sopocachi. Techos altos, lámparas de cristal y balcones interiores. Muy pedido para graduaciones, cenas de empresa y matrimonios de hasta 350 invitados. Calefacción central y servicio de catering propio.',
    address: 'Av. 20 de Octubre 2150, Sopocachi',
    district: 'Sopocachi',
    departamento: 'LA_PAZ',
    latitude: -16.5089,
    longitude: -68.1276,
    capacityMin: 80,
    capacityMax: 350,
    squareMeters: 700,
    spaceType: 'EVENT_HALL',
    uses: ['GRADUATION', 'CORPORATE_EVENT', 'WEDDING', 'CONFERENCE'],
    amenities: ['heating', 'in-house-catering', 'kitchen', 'projector', 'microphones', 'sound-system', 'wifi', 'tables-chairs', 'tableware', 'waiters', 'elevator', 'accessible-bathroom', 'valet-parking'],
    priceBase: 7000,
    priceWeekend: 9500,
    depositPercentage: 30,
    rating: 4.7,
    photos: [
      { file: 'cristal-sopocachi-1.jpg', alt: 'Salón principal montado para cena', prompt: 'Interior of a luxurious event hall: multi-level ornate ceiling, crystal chandeliers, balconies, glossy marble floor with octagonal pattern, round banquet tables with white tablecloths, gold chairs and tall floral centerpieces. Realistic, no text, no logos.' },
      { file: 'cristal-sopocachi-2.jpg', alt: 'Montaje para graduación', prompt: `Classic elegant ballroom in an old renovated mansion in La Paz, Bolivia: high ceilings with crystal chandeliers, tall windows with cream curtains, set for a graduation ceremony with rows of chairs facing a stage with a lectern and a projection screen. ${PHOTO_STYLE}` },
      { file: 'cristal-sopocachi-3.jpg', alt: 'Cena de empresa', prompt: `Classic ballroom with crystal chandeliers set for a corporate gala dinner: long imperial tables with white linen, navy napkins, candles and white orchids, soft warm lighting. ${PHOTO_STYLE}` },
    ],
    rentalItems: [buffet(85), meseros(160), truss(1400), sonido(2000), torta(1500)],
  },
  {
    name: 'Terraza Wiphala Palace',
    slug: 'terraza-wiphala-palace-villa-adela',
    shortDescription: 'Cholet con terraza panorámica y vista al Illimani.',
    description:
      'Cholet en Villa Adela, El Alto. Salón en el cuarto piso y terraza techada en el quinto, con vista al Illimani y a toda la ciudad. Fachada de colores inspirada en la wiphala. Pensado para cumpleaños, bautizos y fiestas de promoción con DJ.',
    address: 'Av. Bolivia 3410, Villa Adela',
    district: 'Villa Adela',
    departamento: 'LA_PAZ',
    latitude: -16.5191,
    longitude: -68.1641,
    capacityMin: 60,
    capacityMax: 250,
    squareMeters: 520,
    spaceType: 'TERRACE',
    uses: ['BIRTHDAY', 'GRADUATION', 'PRIVATE_PARTY'],
    amenities: ['terrace', 'dance-floor', 'sound-system', 'bar', 'alcohol-allowed', 'elevator', 'tables-chairs', 'bathrooms', 'heating', 'smoking-area'],
    priceBase: 3800,
    priceWeekend: 5200,
    depositPercentage: 30,
    instantBooking: true,
    rating: 4.5,
    photos: [
      { file: 'wiphala-1.jpg', alt: 'Terraza con vista al Illimani', prompt: `Covered rooftop event terrace on top of a colorful building in El Alto, Bolivia, at sunset, panoramic view of the city and the snow-capped Illimani mountain, glass railings, lounge sofas, high cocktail tables and a DJ corner with colored lights. ${PHOTO_STYLE}` },
      { file: 'wiphala-2.jpg', alt: 'Salón para fiesta de promoción', prompt: cholet('medium-size party hall with rainbow-colored geometric LED patterns inspired by Andean textiles, a dance floor in the center, lounge seating around, set for a graduation party') },
      { file: 'wiphala-3.jpg', alt: 'Fachada de colores', prompt: 'Exterior of a neo-Andean "cholet" building in El Alto, Bolivia, facade with colorful geometric patterns in red, yellow, green and blue glass and chrome, a rooftop terrace with glass railings, surrounded by red-brick houses, blue sky. Realistic architectural photography. No text, no signs, no logos, no lettering anywhere.' },
    ],
    rentalItems: [sonido(1600), pistaLed(1200), globos(900), buffet(45)],
  },
  // ---------------------------------------------------------------- Cochabamba
  {
    name: 'Quinta Los Molles',
    slug: 'quinta-los-molles-tiquipaya',
    shortDescription: 'Quinta campestre con arcos coloniales y jardín de molles.',
    description:
      'Casona colonial en Tiquipaya con galería de arcos, balcones de madera y un jardín grande bajo molles centenarios. Las mesas se arman sobre el césped con luces colgantes. Cocina para catering y estacionamiento para 80 autos.',
    address: 'Camino a Chapisirca km 2, Tiquipaya',
    district: 'Tiquipaya',
    departamento: 'COCHABAMBA',
    latitude: -17.3345,
    longitude: -66.2148,
    capacityMin: 100,
    capacityMax: 400,
    squareMeters: 4000,
    spaceType: 'GARDEN',
    uses: ['WEDDING', 'BIRTHDAY', 'CORPORATE_EVENT', 'TEAM_BUILDING'],
    amenities: ['garden', 'kitchen', 'external-catering', 'car-parking', 'tables-chairs', 'bathrooms', 'kids-area', 'pool', 'alcohol-allowed', 'natural-light'],
    priceBase: 6000,
    priceWeekend: 8500,
    depositPercentage: 30,
    featured: true,
    rating: 4.8,
    photos: [
      { file: 'los-molles-1.jpg', alt: 'Jardín con mesas y luces colgantes', prompt: `Colonial-style country estate event venue in Cochabamba valley, Bolivia, late afternoon: two-story white house with red tile roof, wooden balconies and an arcade of white arches with sheer curtains, large green lawn with round tables, ivory tablecloths, transparent chairs and white floral centerpieces, string lights crossing above, large old trees. ${PHOTO_STYLE}` },
      { file: 'los-molles-2.jpg', alt: 'Galería de arcos de noche', prompt: `Colonial arcade with white arches at night decorated with warm fairy lights and white draped fabric, cocktail tables with candles, brick-paved patio, green garden, Cochabamba Bolivia. ${PHOTO_STYLE}` },
      { file: 'los-molles-3.jpg', alt: 'Piscina y área de niños', prompt: `Country estate garden in Cochabamba, Bolivia, with a swimming pool surrounded by lawn, lounge chairs, a small playground for kids and a covered wooden gazebo, mountains of the Tunari range in the background, sunny day. ${PHOTO_STYLE}` },
    ],
    rentalItems: [arco(1400), buffet(60), torta(1200), sillas(80), sonido(1900), meseros(130)],
  },
  {
    name: 'Jardín Zen Tunari',
    slug: 'jardin-zen-tunari-quillacollo',
    shortDescription: 'Jardín estilo japonés con bambú y espejo de agua, bajo el Tunari.',
    description:
      'Espacio de inspiración japonesa en Quillacollo: senderos de piedra, bambú, espejo de agua y un pabellón de madera para 150 personas. Muy elegido para bodas íntimas, retiros de empresa y sesiones de fotos.',
    address: 'Av. Blanco Galindo km 12, Quillacollo',
    district: 'Quillacollo',
    departamento: 'COCHABAMBA',
    latitude: -17.3921,
    longitude: -66.2783,
    capacityMin: 30,
    capacityMax: 150,
    squareMeters: 1800,
    spaceType: 'GARDEN',
    uses: ['WEDDING', 'TEAM_BUILDING', 'PHOTO_SHOOT', 'WORKSHOP'],
    amenities: ['garden', 'natural-light', 'wifi', 'external-catering', 'car-parking', 'bathrooms', 'event-coordinator', 'tables-chairs'],
    priceBase: 4200,
    priceWeekend: 5800,
    depositPercentage: 40,
    rating: 4.7,
    photos: [
      { file: 'zen-tunari-1.jpg', alt: 'Espejo de agua y pabellón', prompt: `Zen Japanese-style garden event venue in Cochabamba, Bolivia: a still reflecting pool, stepping stones, tall green bamboo, a dark wooden pavilion with a long table set for an intimate wedding dinner with white flowers and candles, Tunari mountains in the background, soft afternoon light. ${PHOTO_STYLE}` },
      { file: 'zen-tunari-2.jpg', alt: 'Sendero de bambú', prompt: `A stone path through a tall bamboo grove lit with paper lanterns at dusk, leading to a small wooden ceremony deck with white chairs, Japanese garden in Cochabamba, Bolivia. ${PHOTO_STYLE}` },
    ],
    rentalItems: [arco(1300), sillas(85), meseros(130), sonido(1500)],
  },
  {
    name: 'Hacienda El Ceibo',
    slug: 'hacienda-el-ceibo-sacaba',
    shortDescription: 'Hacienda campestre con salón de vidrio y jardín para 600.',
    description:
      'Hacienda de 2 hectáreas en Sacaba con un salón de vidrio climatizado, jardín, churrasquera y capilla. Hacemos matrimonios completos con catering, decoración y música. Hospedaje para los novios incluido.',
    address: 'Carretera antigua a Santa Cruz km 9, Sacaba',
    district: 'Sacaba',
    departamento: 'COCHABAMBA',
    latitude: -17.3989,
    longitude: -66.0402,
    capacityMin: 150,
    capacityMax: 600,
    squareMeters: 20000,
    spaceType: 'OUTDOOR_SPACE',
    uses: ['WEDDING', 'CORPORATE_EVENT', 'BIRTHDAY', 'TEAM_BUILDING'],
    amenities: ['garden', 'in-house-catering', 'kitchen', 'air-conditioning', 'car-parking', 'tables-chairs', 'tableware', 'waiters', 'decoration', 'event-coordinator', 'dance-floor', 'sound-system', 'backup-generator'],
    priceBase: 8500,
    priceWeekend: 12000,
    depositPercentage: 30,
    rating: 4.6,
    photos: [
      { file: 'el-ceibo-1.jpg', alt: 'Salón de vidrio en el jardín', prompt: `Modern glass event pavilion in the middle of a large green garden at a country hacienda in Cochabamba, Bolivia, at blue hour: inside, round tables with gold chairs and tall centerpieces glow with warm light, a tree with red flowers in front, mountains behind. ${PHOTO_STYLE}` },
      { file: 'el-ceibo-2.jpg', alt: 'Capilla de la hacienda', prompt: `Small white colonial chapel at a country hacienda in Cochabamba, Bolivia, decorated for a wedding with white flowers on the wooden pews and an aisle runner, warm sunlight through the doors. ${PHOTO_STYLE}` },
      { file: 'el-ceibo-3.jpg', alt: 'Jardín para cóctel', prompt: `Large lawn at a Cochabamba country hacienda set for a cocktail reception: high tables with white covers, a lounge with white sofas and a flower wall, a stone barbecue area in the back, sunny afternoon. ${PHOTO_STYLE}` },
    ],
    rentalItems: [buffet(75), torta(1500), arco(1500), sonido(2200), pistaLed(1600), meseros(140)],
  },
  // ---------------------------------------------------------------- Santa Cruz
  {
    name: 'Palmeras del Urubó',
    slug: 'palmeras-del-urubo-eventos',
    shortDescription: 'Jardín tropical con piscina y pabellón blanco en el Urubó.',
    description:
      'Jardín tropical elegante con palmeras reales, piscina iluminada y un pabellón blanco con aire acondicionado. Las bodas al atardecer son nuestra especialidad. A 15 minutos del centro cruzando el puente Urubó.',
    address: 'Urbanización Colinas del Urubó, calle Los Tajibos',
    district: 'Urubó',
    departamento: 'SANTA_CRUZ',
    latitude: -17.7529,
    longitude: -63.2418,
    capacityMin: 80,
    capacityMax: 350,
    squareMeters: 3500,
    spaceType: 'GARDEN',
    uses: ['WEDDING', 'BIRTHDAY', 'CORPORATE_EVENT'],
    amenities: ['garden', 'pool', 'air-conditioning', 'in-house-catering', 'bar', 'alcohol-allowed', 'private-parking', 'valet-parking', 'tables-chairs', 'tableware', 'waiters', 'decoration', 'security'],
    priceBase: 9000,
    priceWeekend: 13000,
    depositPercentage: 30,
    featured: true,
    rating: 4.9,
    photos: [
      { file: 'urubo-1.jpg', alt: 'Jardín y piscina al anochecer', prompt: 'Elegant tropical garden event venue in Santa Cruz de la Sierra, Bolivia, at dusk: lush lawn with royal palm trees and tropical plants, a modern white single-story pavilion with glass doors, string lights overhead, round tables with champagne tablecloths, transparent ghost chairs and white rose centerpieces, a lit swimming pool to one side, deep blue evening sky. Realistic professional venue photography, warm lights. No text, no signs, no logos, no lettering.' },
      { file: 'urubo-2.jpg', alt: 'Ceremonia bajo palmeras', prompt: `Tropical wedding ceremony setup in Santa Cruz, Bolivia: an aisle of white chairs on green lawn between tall royal palms, an arch of white flowers and tropical leaves, golden sunset light. ${PHOTO_STYLE}` },
      { file: 'urubo-3.jpg', alt: 'Pabellón climatizado', prompt: `Inside a modern white event pavilion with floor-to-ceiling glass doors open to a tropical garden, set for a wedding reception with long tables, rattan chairs, green tropical leaves and white orchids, warm pendant lights. ${PHOTO_STYLE}` },
    ],
    rentalItems: [arco(1800), buffet(95), torta(1600), sonido(2500), pistaLed(1900), meseros(170), sillas()],
  },
  {
    name: 'Salón Tajibo Imperial',
    slug: 'salon-tajibo-imperial-equipetrol',
    shortDescription: 'Salón climatizado de lujo en Equipetrol para galas y matrimonios.',
    description:
      'Salón de lujo con aire acondicionado central, techo con iluminación arquitectónica y piso de mármol. Recibe galas de empresa, matrimonios y quinceañeras de hasta 700 invitados. Valet parking y seguridad privada.',
    address: 'Av. San Martín 1180, Equipetrol',
    district: 'Equipetrol',
    departamento: 'SANTA_CRUZ',
    latitude: -17.7652,
    longitude: -63.1966,
    capacityMin: 200,
    capacityMax: 700,
    squareMeters: 1300,
    spaceType: 'EVENT_HALL',
    uses: ['WEDDING', 'CORPORATE_EVENT', 'BIRTHDAY', 'CONFERENCE'],
    amenities: ['air-conditioning', 'stage', 'dance-floor', 'sound-system', 'professional-lighting', 'led-screen', 'in-house-catering', 'kitchen', 'valet-parking', 'security', 'security-cameras', 'accessible-bathroom', 'backup-generator', 'waiters'],
    priceBase: 12000,
    priceWeekend: 16500,
    depositPercentage: 30,
    rating: 4.7,
    photos: [
      { file: 'tajibo-1.jpg', alt: 'Salón montado para gala', prompt: `Luxurious modern air-conditioned ballroom in Santa Cruz, Bolivia: coffered ceiling with warm architectural cove lighting and modern crystal chandeliers, white marble floor, round tables with gold tablecloths, champagne chiavari chairs and tall orchid centerpieces, a stage with an LED screen. ${PHOTO_STYLE}` },
      { file: 'tajibo-2.jpg', alt: 'Quinceañera en el salón', prompt: `Luxurious modern ballroom decorated for a sweet fifteen in blush pink and white, a white floral wall backdrop, a dance floor in the center with a pink light wash, round tables around. ${PHOTO_STYLE}` },
    ],
    rentalItems: [sonido(3000), truss(2000), pistaLed(2200), globos(1600), buffet(110), meseros(180)],
  },
  {
    name: 'Jardín Los Mangales',
    slug: 'jardin-los-mangales-porongo',
    shortDescription: 'Jardín tropical con árboles de mango y galería de madera.',
    description:
      'Jardín amplio en Porongo bajo árboles de mango y toborochis, con galería de madera tallada, churrasquera y piscina. Muy elegido para cumpleaños familiares, bautizos y matrimonios campestres.',
    address: 'Camino a Porongo km 4, a 500 m del puente',
    district: 'Porongo',
    departamento: 'SANTA_CRUZ',
    latitude: -17.8337,
    longitude: -63.2787,
    capacityMin: 50,
    capacityMax: 300,
    squareMeters: 5000,
    spaceType: 'GARDEN',
    uses: ['BIRTHDAY', 'WEDDING', 'PRIVATE_PARTY', 'TEAM_BUILDING'],
    amenities: ['garden', 'pool', 'kids-area', 'external-catering', 'alcohol-allowed', 'car-parking', 'tables-chairs', 'bathrooms', 'smoking-area'],
    priceBase: 4500,
    priceWeekend: 6500,
    depositPercentage: 30,
    instantBooking: true,
    rating: 4.5,
    photos: [
      { file: 'mangales-1.jpg', alt: 'Galería de madera y jardín', prompt: `Tropical garden event venue in Porongo, Santa Cruz, Bolivia: a two-story colonial house with a carved reddish wooden balcony and white arches, a big green lawn with round tables with white tablecloths and transparent chairs, string lights above, large mango trees, sunny late afternoon. ${PHOTO_STYLE}` },
      { file: 'mangales-2.jpg', alt: 'Camino de flores de noche', prompt: `Night view of a tropical garden event venue: a tiled path under three arches covered with pink and white flowers, string lights overhead, white lounge poufs and low tables on artificial grass, a modern white building behind, Santa Cruz Bolivia. ${PHOTO_STYLE}` },
    ],
    rentalItems: [buffet(55), globos(950), sonido(1500), sillas(70)],
  },
  {
    name: 'Terraza Bambú Lounge',
    slug: 'terraza-bambu-lounge-equipetrol',
    shortDescription: 'Rooftop con lounge y vista a la ciudad para cócteles y after office.',
    description:
      'Terraza en el piso 14 con barra, sofás lounge y vista a todo Santa Cruz. Pensada para cócteles de empresa, lanzamientos de productos, despedidas y cumpleaños de hasta 150 personas.',
    address: 'Calle La Plata 45, Equipetrol Norte',
    district: 'Equipetrol',
    departamento: 'SANTA_CRUZ',
    latitude: -17.7589,
    longitude: -63.1979,
    capacityMin: 30,
    capacityMax: 150,
    squareMeters: 400,
    spaceType: 'TERRACE',
    uses: ['CORPORATE_EVENT', 'POP_UP', 'PRIVATE_PARTY', 'BIRTHDAY'],
    amenities: ['terrace', 'bar', 'alcohol-allowed', 'sound-system', 'led-screen', 'wifi', 'elevator', 'air-conditioning', 'valet-parking', 'security'],
    priceBase: 5000,
    priceWeekend: 7000,
    depositPercentage: 50,
    rating: 4.6,
    photos: [
      { file: 'bambu-1.jpg', alt: 'Rooftop al atardecer', prompt: `Modern rooftop lounge terrace on a high-rise in Santa Cruz de la Sierra, Bolivia, at sunset: wooden deck, bamboo planters, white lounge sofas, high cocktail tables with candles, an illuminated bar, glass railing and a wide city skyline view with green trees. ${PHOTO_STYLE}` },
      { file: 'bambu-2.jpg', alt: 'Montaje para cóctel de empresa', prompt: `Rooftop terrace at night set for a corporate cocktail: high tables with white stretch covers, a small stage with a screen, warm string lights, a bartender station with glasses, city lights in the background. ${PHOTO_STYLE}` },
    ],
    rentalItems: [sonido(1800), meseros(170), truss(1300)],
  },
];
