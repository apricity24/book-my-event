import type Database from 'better-sqlite3';
import type { Category } from '../db/schema.js';

export interface EventRecord {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  startsAt: string;
  priceCents: number;
  seatsTotal: number;
  seatsAvailable: number;
}

export interface NewEvent {
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  startsAt: string;
  priceCents: number;
  seatsTotal: number;
}

export type EventChanges = Partial<Omit<NewEvent, 'seatsTotal'>>;

export interface EventFilters {
  text?: string;
  name?: string;
  venue?: string;
  category?: Category;
  from?: string;
  to?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  startingAfter?: string;
}

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  starts_at: string;
  price_cents: number;
  seats_total: number;
  seats_available: number;
}

const toRecord = (row: EventRow): EventRecord => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  description: row.description,
  startsAt: row.starts_at,
  priceCents: row.price_cents,
  seatsTotal: row.seats_total,
  seatsAvailable: row.seats_available,
});

const COLUMN_BY_FIELD: Record<keyof EventChanges, string> = {
  code: 'code',
  name: 'name',
  venue: 'venue',
  category: 'category',
  description: 'description',
  startsAt: 'starts_at',
  priceCents: 'price_cents',
};

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);
const contains = (value: string) => `%${escapeLike(value)}%`;

export function createEventRepository(db: Database.Database) {
  const byId = db.prepare('SELECT * FROM events WHERE id = ?');
  const insert = db.prepare(
    `INSERT INTO events (code, name, venue, category, description, starts_at, price_cents, seats_total, seats_available)
     VALUES (@code, @name, @venue, @category, @description, @startsAt, @priceCents, @seatsTotal, @seatsTotal)`,
  );
  const addSeats = db.prepare(
    `UPDATE events
     SET seats_total = seats_total + @seats, seats_available = seats_available + @seats,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = @id`,
  );
  const reserve = db.prepare(
    'UPDATE events SET seats_available = seats_available - @n WHERE id = @id AND seats_available >= @n',
  );
  const release = db.prepare(
    'UPDATE events SET seats_available = seats_available + @n WHERE id = @id',
  );
  const remove = db.prepare('DELETE FROM events WHERE id = ?');
  const bookingCount = db.prepare('SELECT COUNT(*) AS n FROM bookings WHERE event_id = ?');

  return {
    findById(id: number): EventRecord | undefined {
      const row = byId.get(id) as EventRow | undefined;
      return row && toRecord(row);
    },

    /** Throws a SQLite UNIQUE error if the code is already in use. */
    create(event: NewEvent): EventRecord {
      const info = insert.run(event);
      return this.findById(Number(info.lastInsertRowid))!;
    },

    update(id: number, changes: EventChanges): EventRecord | undefined {
      const entries = Object.entries(changes).filter(([, v]) => v !== undefined) as [
        keyof EventChanges,
        unknown,
      ][];
      if (entries.length > 0) {
        const assignments = entries.map(([field]) => `${COLUMN_BY_FIELD[field]} = @${field}`);
        db.prepare(
          `UPDATE events SET ${assignments.join(', ')},
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = @id`,
        ).run({ ...Object.fromEntries(entries), id });
      }
      return this.findById(id);
    },

    addSeats(id: number, seats: number): EventRecord | undefined {
      addSeats.run({ id, seats });
      return this.findById(id);
    },

    /** Atomically takes seats; returns false when fewer than `count` remain. */
    reserveSeats(id: number, count: number): boolean {
      return reserve.run({ id, n: count }).changes === 1;
    },

    releaseSeats(id: number, count: number): void {
      release.run({ id, n: count });
    },

    hasBookings(id: number): boolean {
      return (bookingCount.get(id) as { n: number }).n > 0;
    },

    delete(id: number): void {
      remove.run(id);
    },

    search(filters: EventFilters): EventRecord[] {
      const where: string[] = [];
      const params: Record<string, unknown> = {};
      const add = (clause: string, key: string, value: unknown) => {
        where.push(clause);
        params[key] = value;
      };

      if (filters.startingAfter)
        add('starts_at > @startingAfter', 'startingAfter', filters.startingAfter);
      if (filters.text) {
        add(
          `(name LIKE @text ESCAPE '\\' OR venue LIKE @text ESCAPE '\\' OR code LIKE @text ESCAPE '\\')`,
          'text',
          contains(filters.text),
        );
      }
      if (filters.name) add(`name LIKE @name ESCAPE '\\'`, 'name', contains(filters.name));
      if (filters.venue) add(`venue LIKE @venue ESCAPE '\\'`, 'venue', contains(filters.venue));
      if (filters.category) add('category = @category', 'category', filters.category);
      if (filters.from) add('starts_at >= @from', 'from', filters.from);
      if (filters.to) add('starts_at <= @to', 'to', filters.to);
      if (filters.minPriceCents !== undefined)
        add('price_cents >= @min', 'min', filters.minPriceCents);
      if (filters.maxPriceCents !== undefined)
        add('price_cents <= @max', 'max', filters.maxPriceCents);

      const sql = `SELECT * FROM events ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
                   ORDER BY starts_at ASC, id ASC`;
      return (db.prepare(sql).all(params) as EventRow[]).map(toRecord);
    },
  };
}

export type EventRepository = ReturnType<typeof createEventRepository>;
