import request from 'supertest';
import type { TestContext } from './testApp.js';
import { bearer, type TestUser } from './auth.js';

let counter = 0;

export const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export function eventPayload(overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    code: `EVT-${counter}`,
    name: `Event ${counter}`,
    venue: 'Grand Hall',
    category: 'concert',
    description: 'A great night out',
    startsAt: daysFromNow(10),
    price: 25,
    seats: 100,
    ...overrides,
  };
}

export async function createEvent(
  ctx: TestContext,
  admin: TestUser,
  overrides: Record<string, unknown> = {},
) {
  const res = await request(ctx.app)
    .post('/api/events')
    .set(bearer(admin))
    .send(eventPayload(overrides));
  if (res.status !== 201) throw new Error(`createEvent failed: ${JSON.stringify(res.body)}`);
  return res.body.event as {
    id: number;
    code: string;
    price: number;
    seatsTotal: number;
    seatsAvailable: number;
    startsAt: string;
  };
}
