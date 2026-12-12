import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db/connection.js';
import type { AppConfig } from '../src/config/env.js';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

function build(authRateLimit?: { windowMs: number; max: number }) {
  const dir = mkdtempSync(join(tmpdir(), 'event-booking-sec-'));
  const config: AppConfig = {
    port: 0,
    databasePath: join(dir, 'test.db'),
    jwtSecret: 'test-secret-test-secret',
    jwtExpiresIn: '1h',
    corsOrigin: '*',
  };
  const db = openDatabase(config.databasePath);
  cleanups.push(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return createApp({ db, config, authRateLimit });
}

describe('security headers', () => {
  it('sets hardening headers and hides the framework', async () => {
    const res = await request(build()).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('auth rate limiting', () => {
  const attempt = (app: ReturnType<typeof build>) =>
    request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong-password' });

  it('answers 429 in the standard error envelope once the limit is exceeded', async () => {
    const app = build({ windowMs: 60_000, max: 3 });
    for (let i = 0; i < 3; i += 1) expect((await attempt(app)).status).toBe(401);

    const blocked = await attempt(app);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
    expect(blocked.body.error.message).toMatch(/too many/i);
    expect(blocked.headers['retry-after']).toBeDefined();
  });

  it('also limits registration attempts', async () => {
    const app = build({ windowMs: 60_000, max: 1 });
    await request(app).post('/api/auth/register').send({});
    const blocked = await request(app).post('/api/auth/register').send({});
    expect(blocked.status).toBe(429);
  });

  it('does not limit other endpoints', async () => {
    const app = build({ windowMs: 60_000, max: 1 });
    for (let i = 0; i < 5; i += 1) {
      expect((await request(app).get('/api/health')).status).toBe(200);
    }
  });

  it('is off unless configured', async () => {
    const app = build();
    for (let i = 0; i < 8; i += 1) expect((await attempt(app)).status).toBe(401);
  });
});
