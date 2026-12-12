import bcrypt from 'bcryptjs';
import request from 'supertest';
import type { TestContext } from './testApp.js';

let counter = 0;

export interface TestUser {
  id: number;
  email: string;
  password: string;
  token: string;
}

/** Inserts a user directly (cheap bcrypt cost) and logs in through the API. */
export async function createUser(
  ctx: TestContext,
  role: 'user' | 'admin' = 'user',
): Promise<TestUser> {
  counter += 1;
  const email = `${role}${counter}@example.com`;
  const password = 'password123';
  const hash = bcrypt.hashSync(password, 4);
  const info = ctx.db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(`Test ${role} ${counter}`, email, hash, role);
  const res = await request(ctx.app).post('/api/auth/login').send({ email, password });
  return { id: Number(info.lastInsertRowid), email, password, token: res.body.token };
}

export const bearer = (user: TestUser) => ({ Authorization: `Bearer ${user.token}` });
