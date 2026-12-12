import bcrypt from 'bcryptjs';
import type Database from 'better-sqlite3';
import type { Category } from '../db/schema.js';
import { registerSchema } from '../validation/authSchemas.js';
import { parse } from '../validation/validate.js';

interface AdminInput {
  name: string;
  email: string;
  password: string;
}

/** Creates the admin account, or promotes and refreshes it if the email already exists. */
export async function seedAdmin(db: Database.Database, input: AdminInput): Promise<void> {
  const admin = parse(registerSchema, input);
  const passwordHash = await bcrypt.hash(admin.password, 10);
  db.prepare(
    `INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, 'admin')
     ON CONFLICT (email) DO UPDATE SET name = excluded.name,
       password_hash = excluded.password_hash, role = 'admin'`,
  ).run({ name: admin.name, email: admin.email, passwordHash });
}

interface DemoEvent {
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  inDays: number;
  hour: number;
  price: number;
  seats: number;
}

const DEMO_EVENTS: DemoEvent[] = [
  {
    code: 'JAZZ-RIV-01',
    name: 'Blue Hour: An Evening of Live Jazz',
    venue: 'Riverside Music Hall',
    category: 'concert',
    description:
      'A quartet set by the river, with a second half devoted to audience requests. Doors open an hour early.',
    inDays: 4,
    hour: 19,
    price: 35,
    seats: 120,
  },
  {
    code: 'CONF-DEV-24',
    name: 'Build Day: Practical Web Engineering',
    venue: 'Meridian Convention Centre',
    category: 'conference',
    description:
      'One day, six talks on testing, performance and shipping safely. Lunch and a workshop track are included.',
    inDays: 12,
    hour: 9,
    price: 149,
    seats: 300,
  },
  {
    code: 'FC-DERBY-07',
    name: 'City FC vs Harbour United',
    venue: 'Northgate Stadium',
    category: 'sports',
    description: 'The season derby. Gates open two hours before kick-off.',
    inDays: 9,
    hour: 17,
    price: 28,
    seats: 800,
  },
  {
    code: 'THR-HAMLET-3',
    name: 'Hamlet',
    venue: 'The Alder Theatre',
    category: 'theatre',
    description:
      'A stripped-back staging of the tragedy with a cast of seven. Runs 2h 40m with an interval.',
    inDays: 6,
    hour: 19,
    price: 55,
    seats: 150,
  },
  {
    code: 'COM-LATE-11',
    name: 'The Late Late Laugh',
    venue: 'Cellar Door Comedy Club',
    category: 'comedy',
    description: 'Four headliners and a rotating host. Strictly 18+.',
    inDays: 3,
    hour: 21,
    price: 18,
    seats: 60,
  },
  {
    code: 'FEST-LANT-5',
    name: 'Lantern Festival Night Market',
    venue: 'Old Dock Quarter',
    category: 'festival',
    description: 'Street food, live acts on three stages and a lantern parade at dusk.',
    inDays: 21,
    hour: 16,
    price: 12,
    seats: 2000,
  },
  {
    code: 'WS-CERAM-02',
    name: 'Wheel Throwing for Beginners',
    venue: 'Kiln & Clay Studio',
    category: 'workshop',
    description: 'A three-hour hands-on class. Materials and one firing are included.',
    inDays: 8,
    hour: 10,
    price: 65,
    seats: 12,
  },
  {
    code: 'CONC-SYM-09',
    name: 'Symphony Under the Stars',
    venue: 'Botanic Gardens Amphitheatre',
    category: 'concert',
    description: 'The city orchestra performs Dvořák and Sibelius outdoors. Bring a blanket.',
    inDays: 30,
    hour: 20,
    price: 42,
    seats: 400,
  },
  {
    code: 'CONF-UX-03',
    name: 'Interface: Design Systems Summit',
    venue: 'Meridian Convention Centre',
    category: 'conference',
    description: 'Talks and clinics on building design systems that teams actually use.',
    inDays: 45,
    hour: 9,
    price: 189,
    seats: 250,
  },
];

/** Inserts demo events relative to `now`, at the stated hour in the server's local time. Does nothing if events already exist. Returns the count added. */
export function seedDemoEvents(db: Database.Database, now: Date = new Date()): number {
  const existing = db.prepare('SELECT COUNT(*) AS n FROM events').get() as { n: number };
  if (existing.n > 0) return 0;

  const insert = db.prepare(
    `INSERT INTO events (code, name, venue, category, description, starts_at, price_cents, seats_total, seats_available)
     VALUES (@code, @name, @venue, @category, @description, @startsAt, @priceCents, @seats, @seats)`,
  );
  const insertAll = db.transaction(() => {
    for (const event of DEMO_EVENTS) {
      const start = new Date(now);
      start.setDate(start.getDate() + event.inDays);
      start.setHours(event.hour, 0, 0, 0);
      insert.run({
        ...event,
        startsAt: start.toISOString(),
        priceCents: Math.round(event.price * 100),
      });
    }
  });
  insertAll();
  return DEMO_EVENTS.length;
}
