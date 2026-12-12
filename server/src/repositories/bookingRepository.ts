import type Database from 'better-sqlite3';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface BookingRecord {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  unitPriceCents: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  event: {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
  };
}

export interface NewBooking {
  userId: number;
  eventId: number;
  tickets: number;
  unitPriceCents: number;
  totalPriceCents: number;
  bookedAt: string;
}

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  unit_price_cents: number;
  total_price_cents: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

const toRecord = (row: BookingRow): BookingRecord => ({
  id: row.id,
  userId: row.user_id,
  eventId: row.event_id,
  tickets: row.tickets,
  unitPriceCents: row.unit_price_cents,
  totalPriceCents: row.total_price_cents,
  status: row.status,
  bookedAt: row.booked_at,
  cancelledAt: row.cancelled_at,
  event: {
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export function createBookingRepository(db: Database.Database) {
  const insert = db.prepare(
    `INSERT INTO bookings (user_id, event_id, tickets, unit_price_cents, total_price_cents, booked_at)
     VALUES (@userId, @eventId, @tickets, @unitPriceCents, @totalPriceCents, @bookedAt)`,
  );
  const byId = db.prepare(`${SELECT_WITH_EVENT} WHERE b.id = ?`);
  const byUser = db.prepare(
    `${SELECT_WITH_EVENT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`,
  );
  const markCancelled = db.prepare(
    `UPDATE bookings SET status = 'cancelled', cancelled_at = @cancelledAt
     WHERE id = @id AND status = 'confirmed'`,
  );

  return {
    create(booking: NewBooking): BookingRecord {
      const info = insert.run(booking);
      return this.findById(Number(info.lastInsertRowid))!;
    },
    findById(id: number): BookingRecord | undefined {
      const row = byId.get(id) as BookingRow | undefined;
      return row && toRecord(row);
    },
    listByUser(userId: number): BookingRecord[] {
      return (byUser.all(userId) as BookingRow[]).map(toRecord);
    },
    /** Returns false if the booking was not in the confirmed state. */
    markCancelled(id: number, cancelledAt: string): boolean {
      return markCancelled.run({ id, cancelledAt }).changes === 1;
    },
  };
}

export type BookingRepository = ReturnType<typeof createBookingRepository>;
