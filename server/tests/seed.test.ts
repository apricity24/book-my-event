import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { createTestContext, type TestContext } from './helpers/testApp.js';
import { seedAdmin, seedDemoEvents } from '../src/scripts/seedData.js';

describe('seeding', () => {
  let ctx: TestContext;
  beforeEach(() => {
    ctx = createTestContext();
  });
  afterEach(() => ctx.cleanup());

  it('creates an admin with a hashed password', async () => {
    await seedAdmin(ctx.db, {
      name: 'Boss',
      email: 'Boss@Example.com',
      password: 'a-long-password',
    });
    const row = ctx.db.prepare('SELECT * FROM users').get() as {
      role: string;
      email: string;
      password_hash: string;
    };
    expect(row.role).toBe('admin');
    expect(row.email).toBe('boss@example.com');
    expect(await bcrypt.compare('a-long-password', row.password_hash)).toBe(true);
  });

  it('is idempotent and promotes an existing account to admin', async () => {
    ctx.db
      .prepare(
        `INSERT INTO users (name, email, password_hash) VALUES ('X', 'boss@example.com', 'h')`,
      )
      .run();
    const input = { name: 'Boss', email: 'boss@example.com', password: 'a-long-password' };
    await seedAdmin(ctx.db, input);
    await seedAdmin(ctx.db, input);
    const rows = ctx.db.prepare('SELECT role FROM users').all() as { role: string }[];
    expect(rows).toEqual([{ role: 'admin' }]);
  });

  it('refuses a weak admin password', async () => {
    await expect(
      seedAdmin(ctx.db, { name: 'Boss', email: 'boss@example.com', password: 'short' }),
    ).rejects.toThrow(/at least 8/);
  });

  it('seeds upcoming demo events once', () => {
    const now = new Date('2030-01-01T00:00:00Z');
    expect(seedDemoEvents(ctx.db, now)).toBeGreaterThan(5);
    expect(seedDemoEvents(ctx.db, now)).toBe(0);
    const past = ctx.db
      .prepare('SELECT COUNT(*) n FROM events WHERE starts_at <= ?')
      .get(now.toISOString()) as {
      n: number;
    };
    expect(past.n).toBe(0);
  });
});
