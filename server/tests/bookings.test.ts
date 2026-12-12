import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db/connection.js';
import { createTestContext, type TestContext } from './helpers/testApp.js';
import { bearer, createUser, type TestUser } from './helpers/auth.js';
import { createEvent, daysFromNow } from './helpers/events.js';

describe('bookings', () => {
  let ctx: TestContext;
  let admin: TestUser;
  let alice: TestUser;
  let bob: TestUser;

  beforeEach(async () => {
    ctx = createTestContext();
    admin = await createUser(ctx, 'admin');
    alice = await createUser(ctx, 'user');
    bob = await createUser(ctx, 'user');
  });
  afterEach(() => ctx.cleanup());

  const book = (user: TestUser, eventId: number, body: unknown) =>
    request(ctx.app)
      .post(`/api/events/${eventId}/book`)
      .set(bearer(user))
      .send(body as object);

  const seatsAvailable = (eventId: number) =>
    (
      ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(eventId) as {
        n: number;
      }
    ).n;

  describe('POST /api/events/:id/book', () => {
    it('requires authentication', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });

    it('books tickets, computes the total and reduces availability', async () => {
      const event = await createEvent(ctx, admin, { price: 12.5, seats: 10 });
      const res = await book(alice, event.id, { tickets: 3 });
      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: event.id,
        tickets: 3,
        unitPrice: 12.5,
        totalPrice: 37.5,
        status: 'confirmed',
        cancelledAt: null,
      });
      expect(new Date(res.body.booking.bookedAt).getTime()).not.toBeNaN();
      expect(seatsAvailable(event.id)).toBe(7);
    });

    it('keeps the price at the time of booking when the event price changes later', async () => {
      const event = await createEvent(ctx, admin, { price: 20 });
      const first = await book(alice, event.id, { tickets: 2 });
      await request(ctx.app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ price: 99 });
      const second = await book(bob, event.id, { tickets: 1 });

      expect(first.body.booking).toMatchObject({ unitPrice: 20, totalPrice: 40 });
      expect(second.body.booking).toMatchObject({ unitPrice: 99, totalPrice: 99 });
      const mine = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
      expect(mine.body.bookings[0]).toMatchObject({ unitPrice: 20, totalPrice: 40 });
    });

    it('allows booking exactly the remaining seats', async () => {
      const event = await createEvent(ctx, admin, { seats: 4 });
      const res = await book(alice, event.id, { tickets: 4 });
      expect(res.status).toBe(201);
      expect(seatsAvailable(event.id)).toBe(0);
    });

    it.each([
      ['zero', { tickets: 0 }],
      ['negative', { tickets: -2 }],
      ['fractional', { tickets: 1.5 }],
      ['a string', { tickets: '2' }],
      ['missing', {}],
    ])('rejects %s ticket counts and leaves seats unchanged', async (_label, body) => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const res = await book(alice, event.id, body);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(seatsAvailable(event.id)).toBe(10);
    });

    it('rejects more tickets than are available and leaves seats unchanged', async () => {
      const event = await createEvent(ctx, admin, { seats: 5 });
      const res = await book(alice, event.id, { tickets: 6 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
      expect(res.body.error.message).toMatch(/5/);
      expect(seatsAvailable(event.id)).toBe(5);
      const count = ctx.db.prepare('SELECT COUNT(*) AS n FROM bookings').get() as { n: number };
      expect(count.n).toBe(0);
    });

    it('rejects booking a sold-out event', async () => {
      const event = await createEvent(ctx, admin, { seats: 1 });
      await book(alice, event.id, { tickets: 1 });
      const res = await book(bob, event.id, { tickets: 1 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INSUFFICIENT_SEATS');
    });

    it('rejects booking an event that has already started', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      ctx.setNow(new Date(new Date(event.startsAt).getTime() + 1000));
      const res = await book(alice, event.id, { tickets: 1 });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_STARTED');
      expect(seatsAvailable(event.id)).toBe(10);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await book(alice, 999, { tickets: 1 });
      expect(res.status).toBe(404);
    });
  });

  describe('concurrent booking', () => {
    it('never oversells when many requests race for the last seats', async () => {
      const event = await createEvent(ctx, admin, { seats: 5 });
      const results = await Promise.all(
        Array.from({ length: 20 }, (_, i) => book(i % 2 ? alice : bob, event.id, { tickets: 1 })),
      );
      const confirmed = results.filter((r) => r.status === 201).length;
      const rejected = results.filter((r) => r.status === 409).length;
      expect(confirmed).toBe(5);
      expect(rejected).toBe(15);
      expect(seatsAvailable(event.id)).toBe(0);
    });

    it('never oversells across separate database connections', async () => {
      const event = await createEvent(ctx, admin, { seats: 6 });
      const otherDb = openDatabase(ctx.config.databasePath);
      const otherApp = createApp({ db: otherDb, config: ctx.config });
      try {
        const attempt = (i: number) =>
          request(i % 2 ? otherApp : ctx.app)
            .post(`/api/events/${event.id}/book`)
            .set(bearer(alice))
            .send({ tickets: 2 });
        const results = await Promise.all(Array.from({ length: 10 }, (_, i) => attempt(i)));
        expect(results.filter((r) => r.status === 201)).toHaveLength(3);
        expect(seatsAvailable(event.id)).toBe(0);
      } finally {
        otherDb.close();
      }
    });
  });

  describe('GET /api/bookings/me', () => {
    it('requires authentication', async () => {
      const res = await request(ctx.app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });

    it('returns only my bookings, newest first, with event details', async () => {
      const a = await createEvent(ctx, admin, { name: 'First Show' });
      const b = await createEvent(ctx, admin, { name: 'Second Show' });
      await book(alice, a.id, { tickets: 1 });
      await book(bob, a.id, { tickets: 1 });
      await book(alice, b.id, { tickets: 2 });

      const res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(2);
      expect(res.body.bookings[0].event.name).toBe('Second Show');
      expect(res.body.bookings[1].event.name).toBe('First Show');
      expect(res.body.bookings[0].event).toMatchObject({ venue: 'Grand Hall' });
    });

    it('reports whether a booking can still be cancelled', async () => {
      const event = await createEvent(ctx, admin);
      await book(alice, event.id, { tickets: 1 });
      let res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
      expect(res.body.bookings[0].canCancel).toBe(true);

      ctx.setNow(new Date(new Date(event.startsAt).getTime() + 1));
      res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
      expect(res.body.bookings[0].canCancel).toBe(false);
    });

    it('returns an empty list when there are no bookings', async () => {
      const res = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
      expect(res.body.bookings).toEqual([]);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    const cancel = (user: TestUser, bookingId: number) =>
      request(ctx.app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(user));

    it('requires authentication', async () => {
      const res = await request(ctx.app).post('/api/bookings/1/cancel');
      expect(res.status).toBe(401);
    });

    it('cancels the booking and returns its tickets to availability', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const booked = await book(alice, event.id, { tickets: 4 });
      expect(seatsAvailable(event.id)).toBe(6);

      const res = await cancel(alice, booked.body.booking.id);
      expect(res.status).toBe(200);
      expect(res.body.booking.status).toBe('cancelled');
      expect(new Date(res.body.booking.cancelledAt).getTime()).not.toBeNaN();
      expect(res.body.booking.canCancel).toBe(false);
      expect(seatsAvailable(event.id)).toBe(10);
    });

    it('only lets the booking owner cancel', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const booked = await book(alice, event.id, { tickets: 2 });

      const asBob = await cancel(bob, booked.body.booking.id);
      expect(asBob.status).toBe(403);
      const asAdmin = await cancel(admin, booked.body.booking.id);
      expect(asAdmin.status).toBe(403);
      expect(seatsAvailable(event.id)).toBe(8);
    });

    it('refuses to cancel twice and does not restore seats a second time', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const booked = await book(alice, event.id, { tickets: 3 });
      await cancel(alice, booked.body.booking.id);

      const again = await cancel(alice, booked.body.booking.id);
      expect(again.status).toBe(409);
      expect(again.body.error.code).toBe('ALREADY_CANCELLED');
      expect(seatsAvailable(event.id)).toBe(10);
    });

    it('refuses to cancel once the event has started', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const booked = await book(alice, event.id, { tickets: 2 });
      ctx.setNow(new Date(new Date(event.startsAt).getTime() + 1000));

      const res = await cancel(alice, booked.body.booking.id);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_STARTED');
      expect(seatsAvailable(event.id)).toBe(8);
    });

    it('returns 404 for an unknown booking', async () => {
      const res = await cancel(alice, 999);
      expect(res.status).toBe(404);
    });

    it('lets the seats be booked again after a cancellation', async () => {
      const event = await createEvent(ctx, admin, { seats: 2 });
      const booked = await book(alice, event.id, { tickets: 2 });
      await cancel(alice, booked.body.booking.id);
      const res = await book(bob, event.id, { tickets: 2 });
      expect(res.status).toBe(201);
    });

    it('does not double-restore seats when cancel requests race', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const booked = await book(alice, event.id, { tickets: 3 });
      const results = await Promise.all(
        Array.from({ length: 5 }, () => cancel(alice, booked.body.booking.id)),
      );
      expect(results.filter((r) => r.status === 200)).toHaveLength(1);
      expect(seatsAvailable(event.id)).toBe(10);
    });
  });

  it('keeps a booking after the event date moves into the future again', async () => {
    const event = await createEvent(ctx, admin, { startsAt: daysFromNow(2) });
    const booked = await book(alice, event.id, { tickets: 1 });
    await request(ctx.app)
      .put(`/api/events/${event.id}`)
      .set(bearer(admin))
      .send({ startsAt: daysFromNow(5) });
    const mine = await request(ctx.app).get('/api/bookings/me').set(bearer(alice));
    expect(mine.body.bookings[0].id).toBe(booked.body.booking.id);
    expect(mine.body.bookings[0].event.startsAt).not.toBe(event.startsAt);
  });
});
