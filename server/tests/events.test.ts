import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, type TestContext } from './helpers/testApp.js';
import { bearer, createUser, type TestUser } from './helpers/auth.js';
import { createEvent, daysFromNow, eventPayload } from './helpers/events.js';

describe('events', () => {
  let ctx: TestContext;
  let admin: TestUser;
  let member: TestUser;

  beforeEach(async () => {
    ctx = createTestContext();
    admin = await createUser(ctx, 'admin');
    member = await createUser(ctx, 'user');
  });
  afterEach(() => ctx.cleanup());

  describe('authentication', () => {
    it.each([
      ['get', '/api/events'],
      ['get', '/api/events/search'],
      ['get', '/api/events/1'],
      ['post', '/api/events'],
      ['put', '/api/events/1'],
      ['delete', '/api/events/1'],
      ['post', '/api/events/1/add-seats'],
    ] as const)('requires a token for %s %s', async (method, path) => {
      const res = await request(ctx.app)[method](path);
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events', () => {
    it('lets an admin create an event', async () => {
      const res = await request(ctx.app)
        .post('/api/events')
        .set(bearer(admin))
        .send(eventPayload({ code: 'ROCK-1', price: 49.99, seats: 80 }));
      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        code: 'ROCK-1',
        price: 49.99,
        seatsTotal: 80,
        seatsAvailable: 80,
      });
      expect(res.body.event.id).toEqual(expect.any(Number));
    });

    it('forbids regular users', async () => {
      const res = await request(ctx.app)
        .post('/api/events')
        .set(bearer(member))
        .send(eventPayload());
      expect(res.status).toBe(403);
    });

    it('rejects a duplicate event code with a clear error', async () => {
      await createEvent(ctx, admin, { code: 'DUP-1' });
      const res = await request(ctx.app)
        .post('/api/events')
        .set(bearer(admin))
        .send(eventPayload({ code: 'dup-1' }));
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
      expect(res.body.error.message).toMatch(/dup-1/i);
    });

    it.each([
      ['missing name', { name: '' }],
      ['unknown category', { category: 'rave' }],
      ['negative price', { price: -1 }],
      ['price with fractions of a cent', { price: 10.999 }],
      ['non-integer seats', { seats: 1.5 }],
      ['negative seats', { seats: -3 }],
      ['unparseable date', { startsAt: 'next tuesday' }],
      ['date in the past', { startsAt: daysFromNow(-1) }],
    ])('rejects %s', async (_label, patch) => {
      const res = await request(ctx.app)
        .post('/api/events')
        .set(bearer(admin))
        .send(eventPayload(patch));
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/events', () => {
    it('lists upcoming events soonest first and hides past ones', async () => {
      const later = await createEvent(ctx, admin, { startsAt: daysFromNow(20) });
      const sooner = await createEvent(ctx, admin, { startsAt: daysFromNow(5) });
      const past = await createEvent(ctx, admin, { startsAt: daysFromNow(1) });
      ctx.db.prepare('UPDATE events SET starts_at = ? WHERE id = ?').run(daysFromNow(-2), past.id);

      const res = await request(ctx.app).get('/api/events').set(bearer(member));
      expect(res.status).toBe(200);
      expect(res.body.events.map((e: { id: number }) => e.id)).toEqual([sooner.id, later.id]);
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns the event', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app).get(`/api/events/${event.id}`).set(bearer(member));
      expect(res.status).toBe(200);
      expect(res.body.event.id).toBe(event.id);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await request(ctx.app).get('/api/events/999').set(bearer(member));
      expect(res.status).toBe(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      const res = await request(ctx.app).get('/api/events/abc').set(bearer(member));
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await createEvent(ctx, admin, {
        code: 'JAZZ-1',
        name: 'Blue Note Jazz Night',
        venue: 'Riverside Club',
        category: 'concert',
        price: 30,
        startsAt: daysFromNow(3),
      });
      await createEvent(ctx, admin, {
        code: 'TECH-1',
        name: 'DevSummit',
        venue: 'Convention Centre',
        category: 'conference',
        price: 120,
        startsAt: daysFromNow(15),
      });
      await createEvent(ctx, admin, {
        code: 'PLAY-1',
        name: 'Hamlet',
        venue: 'Riverside Theatre',
        category: 'theatre',
        price: 60,
        startsAt: daysFromNow(30),
      });
    });

    const search = async (query: Record<string, string>) => {
      const res = await request(ctx.app).get('/api/events/search').query(query).set(bearer(member));
      expect(res.status).toBe(200);
      return res.body.events.map((e: { code: string }) => e.code) as string[];
    };

    it('returns everything upcoming without filters', async () => {
      expect(await search({})).toEqual(['JAZZ-1', 'TECH-1', 'PLAY-1']);
    });

    it('filters by name, case-insensitively', async () => {
      expect(await search({ name: 'jazz' })).toEqual(['JAZZ-1']);
    });

    it('filters by venue', async () => {
      expect(await search({ venue: 'riverside' })).toEqual(['JAZZ-1', 'PLAY-1']);
    });

    it('filters by category', async () => {
      expect(await search({ category: 'conference' })).toEqual(['TECH-1']);
    });

    it('filters by price range, inclusive', async () => {
      expect(await search({ minPrice: '30', maxPrice: '60' })).toEqual(['JAZZ-1', 'PLAY-1']);
    });

    it('filters by date range', async () => {
      expect(await search({ from: daysFromNow(10), to: daysFromNow(20) })).toEqual(['TECH-1']);
    });

    it('free-text q matches name, venue or code', async () => {
      expect(await search({ q: 'summit' })).toEqual(['TECH-1']);
      expect(await search({ q: 'convention' })).toEqual(['TECH-1']);
      expect(await search({ q: 'play-1' })).toEqual(['PLAY-1']);
    });

    it('combines filters', async () => {
      expect(await search({ venue: 'riverside', category: 'theatre' })).toEqual(['PLAY-1']);
    });

    it('treats LIKE wildcards in the query literally', async () => {
      expect(await search({ name: '%' })).toEqual([]);
    });

    it('rejects invalid filter values', async () => {
      const res = await request(ctx.app)
        .get('/api/events/search')
        .query({ minPrice: 'cheap' })
        .set(bearer(member));
      expect(res.status).toBe(400);
    });

    it('can include past events when asked', async () => {
      ctx.db.prepare(`UPDATE events SET starts_at = ? WHERE code = 'JAZZ-1'`).run(daysFromNow(-5));
      expect(await search({})).not.toContain('JAZZ-1');
      expect(await search({ includePast: 'true' })).toContain('JAZZ-1');
    });
  });

  describe('PUT /api/events/:id', () => {
    it('lets an admin update details', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app)
        .put(`/api/events/${event.id}`)
        .set(bearer(admin))
        .send({ name: 'Renamed', price: 35.5 });
      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({ name: 'Renamed', price: 35.5, code: event.code });
    });

    it('forbids regular users', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app)
        .put(`/api/events/${event.id}`)
        .set(bearer(member))
        .send({ name: 'Hacked' });
      expect(res.status).toBe(403);
    });

    it('rejects changing the code to one already in use', async () => {
      await createEvent(ctx, admin, { code: 'TAKEN' });
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app)
        .put(`/api/events/${event.id}`)
        .set(bearer(admin))
        .send({ code: 'TAKEN' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
    });

    it('allows keeping the same code', async () => {
      const event = await createEvent(ctx, admin, { code: 'SAME' });
      const res = await request(ctx.app)
        .put(`/api/events/${event.id}`)
        .set(bearer(admin))
        .send({ code: 'SAME', venue: 'New Venue' });
      expect(res.status).toBe(200);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await request(ctx.app)
        .put('/api/events/999')
        .set(bearer(admin))
        .send({ name: 'x' });
      expect(res.status).toBe(404);
    });

    it('rejects an empty update', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app).put(`/api/events/${event.id}`).set(bearer(admin)).send({});
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('adds seats to both capacity and availability', async () => {
      const event = await createEvent(ctx, admin, { seats: 10 });
      const res = await request(ctx.app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(bearer(admin))
        .send({ seats: 50 });
      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({ seatsTotal: 60, seatsAvailable: 60 });
    });

    it('forbids regular users', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(bearer(member))
        .send({ seats: 5 });
      expect(res.status).toBe(403);
    });

    it.each([0, -5, 2.5, 'ten'])('rejects %s seats', async (seats) => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(bearer(admin))
        .send({ seats });
      expect(res.status).toBe(400);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await request(ctx.app)
        .post('/api/events/999/add-seats')
        .set(bearer(admin))
        .send({ seats: 5 });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('lets an admin delete an event with no bookings', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(admin));
      expect(res.status).toBe(204);
      const after = await request(ctx.app).get(`/api/events/${event.id}`).set(bearer(admin));
      expect(after.status).toBe(404);
    });

    it('forbids regular users', async () => {
      const event = await createEvent(ctx, admin);
      const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(member));
      expect(res.status).toBe(403);
    });

    it('returns 404 for an unknown event', async () => {
      const res = await request(ctx.app).delete('/api/events/999').set(bearer(admin));
      expect(res.status).toBe(404);
    });

    it('refuses to delete an event that has booking history', async () => {
      const event = await createEvent(ctx, admin);
      ctx.db
        .prepare(
          `INSERT INTO bookings (user_id, event_id, tickets, unit_price_cents, total_price_cents, booked_at)
           VALUES (?, ?, 1, 2500, 2500, ?)`,
        )
        .run(member.id, event.id, new Date().toISOString());
      const res = await request(ctx.app).delete(`/api/events/${event.id}`).set(bearer(admin));
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
      const count = ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get() as { n: number };
      expect(count.n).toBe(1);
    });
  });
});
