import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createTestContext, type TestContext } from './helpers/testApp.js';

describe('application foundation', () => {
  let ctx: TestContext;
  beforeEach(() => {
    ctx = createTestContext();
  });
  afterEach(() => ctx.cleanup());

  it('reports health', async () => {
    const res = await request(ctx.app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns a JSON error for unknown routes', async () => {
    const res = await request(ctx.app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns a JSON error for malformed JSON bodies', async () => {
    const res = await request(ctx.app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});

describe('database schema', () => {
  let ctx: TestContext;
  beforeEach(() => {
    ctx = createTestContext();
  });
  afterEach(() => ctx.cleanup());

  const insertEvent = (overrides: Record<string, unknown> = {}) =>
    ctx.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_total, seats_available)
         VALUES (@code, 'Show', 'Hall', 'concert', '2999-01-01T00:00:00.000Z', 1000, 10, 10)`,
      )
      .run({ code: 'EVT-1', ...overrides });

  it('enforces unique event codes', () => {
    insertEvent();
    expect(() => insertEvent()).toThrow(/UNIQUE/);
  });

  it('refuses negative seats available', () => {
    expect(() =>
      ctx.db
        .prepare(
          `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_total, seats_available)
           VALUES ('X', 'Show', 'Hall', 'concert', '2999-01-01T00:00:00.000Z', 1000, 10, -1)`,
        )
        .run(),
    ).toThrow(/CHECK/);
  });

  it('refuses unknown categories', () => {
    expect(
      () => insertEvent({ code: 'C2' }) && ctx.db.exec(`UPDATE events SET category='x'`),
    ).toThrow(/CHECK/);
  });
});
