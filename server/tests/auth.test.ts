import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createTestContext, type TestContext } from './helpers/testApp.js';
import { bearer, createUser } from './helpers/auth.js';

describe('auth', () => {
  let ctx: TestContext;
  beforeEach(() => {
    ctx = createTestContext();
  });
  afterEach(() => ctx.cleanup());

  const validBody = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret-pass-1' };

  describe('POST /api/auth/register', () => {
    it('creates a regular user and returns a token without the password hash', async () => {
      const res = await request(ctx.app).post('/api/auth/register').send(validBody);
      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Asha Rao',
        email: 'asha@example.com',
        role: 'user',
      });
      expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    });

    it('stores a bcrypt hash, never the plain password', async () => {
      await request(ctx.app).post('/api/auth/register').send(validBody);
      const row = ctx.db.prepare('SELECT password_hash FROM users').get() as {
        password_hash: string;
      };
      expect(row.password_hash).not.toContain('secret-pass-1');
      expect(row.password_hash).toMatch(/^\$2[aby]\$/);
    });

    it('ignores any attempt to self-assign the admin role', async () => {
      const res = await request(ctx.app)
        .post('/api/auth/register')
        .send({ ...validBody, role: 'admin' });
      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('rejects a duplicate email regardless of case', async () => {
      await request(ctx.app).post('/api/auth/register').send(validBody);
      const res = await request(ctx.app)
        .post('/api/auth/register')
        .send({ ...validBody, email: 'ASHA@example.com' });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_TAKEN');
    });

    it.each([
      ['invalid email', { email: 'not-an-email' }],
      ['short password', { password: 'short' }],
      ['missing name', { name: '' }],
    ])('rejects %s', async (_label, patch) => {
      const res = await request(ctx.app)
        .post('/api/auth/register')
        .send({ ...validBody, ...patch });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(ctx.app).post('/api/auth/register').send(validBody);
    });

    it('returns a token for valid credentials', async () => {
      const res = await request(ctx.app)
        .post('/api/auth/login')
        .send({ email: 'asha@example.com', password: validBody.password });
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('asha@example.com');
      const payload = jwt.verify(res.body.token, ctx.config.jwtSecret) as jwt.JwtPayload;
      expect(payload.role).toBe('user');
    });

    it('rejects a wrong password', async () => {
      const res = await request(ctx.app)
        .post('/api/auth/login')
        .send({ email: 'asha@example.com', password: 'wrong-password' });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('gives the same error for an unknown email', async () => {
      const res = await request(ctx.app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'whatever-123' });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('validates the payload', async () => {
      const res = await request(ctx.app).post('/api/auth/login').send({ email: 'x' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/auth/me', () => {
    it('requires a token', async () => {
      const res = await request(ctx.app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('rejects a malformed token', async () => {
      const res = await request(ctx.app).get('/api/auth/me').set('Authorization', 'Bearer junk');
      expect(res.status).toBe(401);
    });

    it('rejects a token signed with another secret', async () => {
      const forged = jwt.sign({ sub: '1', role: 'admin' }, 'another-secret-another-secret');
      const res = await request(ctx.app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${forged}`);
      expect(res.status).toBe(401);
    });

    it('rejects a valid token whose user no longer exists', async () => {
      const token = jwt.sign({ sub: '999', role: 'user' }, ctx.config.jwtSecret);
      const res = await request(ctx.app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
    });

    it('returns the current user', async () => {
      const user = await createUser(ctx, 'admin');
      const res = await request(ctx.app).get('/api/auth/me').set(bearer(user));
      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({ id: user.id, role: 'admin' });
    });
  });
});
