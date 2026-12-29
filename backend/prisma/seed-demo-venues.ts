import {
  BookingStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
  PriceType,
  PriceUnit,
  PrismaClient,
  RentalItemChargeBasis,
  UserRole,
  UserStatus,
  VenueMediaType,
  VenueStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DEMO_VENUES, DemoVenue } from './seed-data/demo-venues';

// Carga los locales demo (seed-data/demo-venues.ts) con fotos, precios, catalogo, reservas y
// resenas, para probar la app en local y grabar los videos de promo/. Solo agrega datos: no toca
// los usuarios ni los locales del seed normal.
//
// Se puede correr las veces que haga falta: antes de crear, borra todo lo que pertenece a las
// cuentas demo (@mievento.test). Se niega a correr fuera de una base local (_dev o _test).
//
//   docker compose exec -T backend npm run prisma:seed:demo-venues
//
// Cuentas (contrasena Password123!, la misma del seed normal):
//   demo.propietario@mievento.test  OWNER, dueno de todos los locales demo
//   demo.cliente1..4@mievento.test  CLIENT, autores de las reservas y resenas

const prisma = new PrismaClient();
const DEMO_DOMAIN = '@mievento.test';
const OWNER_EMAIL = `demo.propietario${DEMO_DOMAIN}`;
const PASSWORD = 'Password123!';

const CLIENTS = [
  { email: `demo.cliente1${DEMO_DOMAIN}`, fullName: 'Carla Mamani Quispe', phone: '+59170000101', city: 'El Alto' },
  { email: `demo.cliente2${DEMO_DOMAIN}`, fullName: 'Jorge Rojas Vargas', phone: '+59170000102', city: 'Cochabamba' },
  { email: `demo.cliente3${DEMO_DOMAIN}`, fullName: 'Valeria Suárez Justiniano', phone: '+59170000103', city: 'Santa Cruz' },
  { email: `demo.cliente4${DEMO_DOMAIN}`, fullName: 'Miguel Choque Flores', phone: '+59170000104', city: 'La Paz' },
];

const REVIEWS: Record<number, string[]> = {
  5: [
    'Todo salió perfecto. La atención fue de primera y los invitados quedaron encantados.',
    'El lugar es aún más lindo en persona. Nos ayudaron con todo el montaje.',
    'Lo recomiendo al cien. Puntuales, ordenados y muy amables.',
  ],
  4: [
    'Muy buen salón, solo tardaron un poco en entregarnos el sonido. Volvería.',
    'Lindo lugar y buen precio. El parqueo se llenó rápido.',
  ],
};

const EVENT_LABEL: Record<string, string> = {
  WEDDING: 'Matrimonio',
  BIRTHDAY: 'Quinceañera',
  PRIVATE_PARTY: 'Fiesta privada',
  GRADUATION: 'Graduación',
  CORPORATE_EVENT: 'Evento de empresa',
  CONFERENCE: 'Conferencia',
  PHOTO_SHOOT: 'Sesión de fotos',
  TEAM_BUILDING: 'Team building',
  WORKSHOP: 'Taller',
  POP_UP: 'Lanzamiento',
};

const time = (value: string) => new Date(`1970-01-01T${value}:00.000Z`);
const day = (offset: number) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offset);
  return d;
};

function assertLocalDatabase() {
  const url = process.env.DATABASE_URL ?? '';
  const name = url.split('/').pop()?.split('?')[0] ?? '';
  if (process.env.NODE_ENV === 'production' || !/_(dev|test)$/.test(name)) {
    console.error(`Base "${name}": este script solo corre en una base local (_dev o _test).`);
    process.exit(1);
  }
  console.log(`Base: ${name}`);
}

async function removePreviousDemo() {
  const users = await prisma.user.findMany({ where: { email: { endsWith: DEMO_DOMAIN } }, select: { id: true } });
  const userIds = users.map((u) => u.id);
  const venues = await prisma.venue.findMany({ where: { ownerId: { in: userIds } }, select: { id: true } });
  const venueIds = venues.map((v) => v.id);
  const bookingWhere = { OR: [{ venueId: { in: venueIds } }, { clientId: { in: userIds } }] };
  const bookingIds = (await prisma.booking.findMany({ where: bookingWhere, select: { id: true } })).map((b) => b.id);

  await prisma.$transaction([
    prisma.review.deleteMany({ where: { bookingId: { in: bookingIds } } }),
    prisma.payment.deleteMany({ where: { bookingId: { in: bookingIds } } }),
    prisma.bookingDate.deleteMany({ where: { bookingId: { in: bookingIds } } }),
    prisma.booking.deleteMany({ where: { id: { in: bookingIds } } }),
    prisma.venue.deleteMany({ where: { id: { in: venueIds } } }),
  ]);
  return { venues: venueIds.length, bookings: bookingIds.length };
}

async function upsertUser(data: { email: string; fullName: string; phone: string; role: UserRole; city?: string }, passwordHash: string) {
  return prisma.user.upsert({
    where: { email: data.email },
    update: { fullName: data.fullName, role: data.role, status: UserStatus.ACTIVE },
    create: { ...data, passwordHash, status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
  });
}

async function createVenue(v: DemoVenue, ownerId: string, adminId: string | undefined, catalogs: Catalogs) {
  const spaceTypeId = catalogs.spaceTypes.get(v.spaceType);
  const photoUrls = v.photos.map((p) => `/demo/venues/${p.file}`);

  const venue = await prisma.venue.create({
    data: {
      ownerId,
      name: v.name,
      slug: v.slug,
      description: v.description,
      shortDescription: v.shortDescription,
      address: v.address,
      district: v.district,
      departamento: v.departamento,
      latitude: v.latitude,
      longitude: v.longitude,
      capacityMin: v.capacityMin,
      capacityMax: v.capacityMax,
      squareMeters: v.squareMeters,
      spaceTypeId,
      minimumHours: 6,
      priceUnit: PriceUnit.DAY,
      instantBooking: v.instantBooking ?? false,
      depositPercentage: v.depositPercentage,
      contactPhone: '+59170000100',
      photos: photoUrls,
      rules: 'Música hasta las 3:00. No se permite pirotecnia dentro del salón. La decoración se monta desde las 9:00 del día del evento.',
      cancellationPolicy: 'El anticipo se devuelve completo hasta 30 días antes del evento. Después, se puede cambiar la fecha una vez, sujeto a disponibilidad.',
      status: VenueStatus.ACTIVE,
      isVerified: true,
      verifiedAt: new Date(),
      verifiedById: adminId,
      isFeatured: v.featured ?? false,
      featuredUntil: v.featured ? day(180) : null,
      viewCount: 300 + Math.round(v.capacityMax * 1.7),
      bookingCount: 8 + Math.round(v.capacityMax / 40),
      media: {
        create: v.photos.map((p, i) => ({
          type: VenueMediaType.IMAGE,
          url: photoUrls[i],
          alt: p.alt,
          sortOrder: i,
          isCover: i === 0,
        })),
      },
      prices: {
        create: [
          { priceType: PriceType.BASE, price: v.priceBase },
          ...[5, 6, 0].map((dow) => ({ priceType: PriceType.WEEKEND, dayOfWeek: dow, price: v.priceWeekend })),
        ],
      },
      openingHours: {
        create: [0, 1, 2, 3, 4, 5, 6].map((dow) => ({ dayOfWeek: dow, opensAt: time('09:00'), closesAt: time('03:00') })),
      },
      amenities: {
        create: v.amenities
          .filter((key) => catalogs.amenities.has(key))
          .map((key) => ({ amenityId: catalogs.amenities.get(key)! })),
      },
      uses: {
        create: v.uses
          .filter((key) => catalogs.useTypes.has(key))
          .map((key, i) => ({ useTypeId: catalogs.useTypes.get(key)!, isPrimary: i === 0 })),
      },
    },
  });

  const categoryNames = [...new Set(v.rentalItems.map((item) => item.category))];
  const categories = new Map<string, string>();
  for (const [i, name] of categoryNames.entries()) {
    const category = await prisma.venueRentalItemCategory.create({ data: { venueId: venue.id, name, sortOrder: i } });
    categories.set(name, category.id);
  }
  await prisma.venueRentalItem.createMany({
    data: v.rentalItems.map((item, i) => ({
      venueId: venue.id,
      name: item.name,
      categoryId: categories.get(item.category)!,
      description: item.description,
      photoUrl: item.photo ? `/demo/catalogo/${item.photo}` : null,
      pricePerUnit: item.price ?? null,
      isIncluded: item.price == null,
      chargeBasis: RentalItemChargeBasis.PER_EVENT,
      unitLabel: item.unit ?? 'unidad',
      stockQty: item.stock ?? null,
      sortOrder: i,
    })),
  });
  return venue;
}

type Catalogs = { spaceTypes: Map<string, string>; useTypes: Map<string, string>; amenities: Map<string, string> };

async function createBooking(opts: {
  venue: { id: string };
  ownerId: string;
  demo: DemoVenue;
  clientId: string;
  offset: number;
  status: BookingStatus;
  eventKey: string;
  guests: number;
}) {
  const { venue, ownerId, demo, clientId, offset, status, eventKey, guests } = opts;
  const date = day(offset);
  const isWeekend = [5, 6, 0].includes(date.getUTCDay());
  const price = isWeekend ? demo.priceWeekend : demo.priceBase;
  const deposit = Math.round((price * demo.depositPercentage) / 100);
  return prisma.booking.create({
    data: {
      venueId: venue.id,
      clientId,
      eventType: EVENT_LABEL[eventKey] ?? 'Evento social',
      eventDate: date,
      endDate: date,
      startTime: time('19:00'),
      endTime: time('03:00'),
      guestCount: guests,
      basePrice: demo.priceBase,
      appliedPrice: price,
      totalPrice: price,
      depositAmount: deposit,
      depositPaid: status === BookingStatus.DEPOSIT_PAID || status === BookingStatus.COMPLETED,
      status,
      dates: { create: { venueId: venue.id, date, startTime: time('19:00'), endTime: time('03:00'), appliedPrice: price } },
      payments: { create: paymentsFor(status, { price, deposit, date, ownerId }) },
    },
  });
}

// Pagos confirmados, para que Ganancias del propietario muestre numeros por mes: el anticipo un
// mes antes del evento y el saldo el mismo dia.
function paymentsFor(status: BookingStatus, o: { price: number; deposit: number; date: Date; ownerId: string }) {
  const confirmed = (amount: number, paymentType: PaymentType, method: PaymentMethod, at: Date) => ({
    amount, paymentType, method, status: PaymentStatus.COMPLETED, confirmedByOwnerId: o.ownerId, confirmedAt: at, paidAt: at,
  });
  const monthBefore = new Date(Math.min(o.date.getTime() - 30 * 86_400_000, Date.now()));
  if (status === BookingStatus.COMPLETED) {
    return [
      confirmed(o.deposit, PaymentType.DEPOSIT, PaymentMethod.QR_BANK, monthBefore),
      confirmed(o.price - o.deposit, PaymentType.REMAINING, PaymentMethod.BANK_TRANSFER, o.date),
    ];
  }
  if (status === BookingStatus.DEPOSIT_PAID) return [confirmed(o.deposit, PaymentType.DEPOSIT, PaymentMethod.QR_BANK, day(-2))];
  return [];
}

async function main() {
  assertLocalDatabase();
  const removed = await removePreviousDemo();
  if (removed.venues) console.log(`Borrados de la carga anterior: ${removed.venues} locales y ${removed.bookings} reservas.`);

  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  const owner = await upsertUser(
    { email: OWNER_EMAIL, fullName: 'Rodrigo Mendoza Apaza', phone: '+59170000100', role: UserRole.OWNER, city: 'La Paz' },
    passwordHash,
  );
  const clients = [];
  for (const c of CLIENTS) clients.push(await upsertUser({ ...c, role: UserRole.CLIENT }, passwordHash));
  const admin = await prisma.user.findFirst({ where: { role: UserRole.ADMIN }, select: { id: true } });

  const [spaceTypes, useTypes, amenities] = await Promise.all([
    prisma.spaceType.findMany({ select: { id: true, key: true } }),
    prisma.useType.findMany({ select: { id: true, key: true } }),
    prisma.amenity.findMany({ select: { id: true, key: true } }),
  ]);
  const catalogs: Catalogs = {
    spaceTypes: new Map(spaceTypes.map((s) => [s.key, s.id])),
    useTypes: new Map(useTypes.map((u) => [u.key, u.id])),
    amenities: new Map(amenities.map((a) => [a.key, a.id])),
  };
  if (catalogs.useTypes.size === 0) throw new Error('Faltan los catalogos: corre primero el seed normal o prisma:seed:catalog.');

  for (const [i, demo] of DEMO_VENUES.entries()) {
    const venue = await createVenue(demo, owner.id, admin?.id, catalogs);

    // Tres eventos pasados con resena: dos de 5 estrellas y una de 4 o 5 segun el promedio.
    const ratings = demo.rating >= 4.75 ? [5, 5, 5] : [5, 5, 4];
    for (const [r, rating] of ratings.entries()) {
      const client = clients[(i + r) % clients.length];
      const eventKey = demo.uses[r % demo.uses.length];
      const booking = await createBooking({
        venue, ownerId: owner.id, demo, clientId: client.id, offset: -20 - i * 3 - r * 17, status: BookingStatus.COMPLETED, eventKey,
        guests: Math.round((demo.capacityMin + demo.capacityMax) / 2),
      });
      await prisma.review.create({
        data: {
          venueId: venue.id,
          clientId: client.id,
          bookingId: booking.id,
          rating,
          comment: REVIEWS[rating][(i + r) % REVIEWS[rating].length],
          isVerified: true,
          createdAt: new Date(booking.eventDate.getTime() + 2 * 86_400_000),
        },
      });
    }

    // Dos reservas que vienen: una por aprobar y una con anticipo pagado, para que el panel del
    // propietario tenga movimiento.
    await createBooking({
      venue, ownerId: owner.id, demo, clientId: clients[(i + 1) % clients.length].id, offset: 12 + i * 2, status: BookingStatus.PENDING,
      eventKey: demo.uses[0], guests: demo.capacityMin + 40,
    });
    await createBooking({
      venue, ownerId: owner.id, demo, clientId: clients[(i + 2) % clients.length].id, offset: 30 + i * 3, status: BookingStatus.DEPOSIT_PAID,
      eventKey: demo.uses[1] ?? demo.uses[0], guests: demo.capacityMax - 30,
    });
    console.log(`  ${demo.name} (${demo.departamento}) · ${demo.photos.length} fotos · ${demo.rentalItems.length} items`);
  }

  console.log(`\nListo: ${DEMO_VENUES.length} locales demo. Propietario: ${OWNER_EMAIL} · clientes: demo.cliente1..4${DEMO_DOMAIN}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
