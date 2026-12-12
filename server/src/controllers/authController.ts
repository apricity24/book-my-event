import type { Request, Response } from 'express';
import type { AuthService } from '../services/authService.js';
import { requireUser } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../validation/authSchemas.js';
import { parse } from '../validation/validate.js';

export function createAuthController(auth: AuthService) {
  return {
    async register(req: Request, res: Response) {
      const result = await auth.register(parse(registerSchema, req.body));
      res.status(201).json(result);
    },
    async login(req: Request, res: Response) {
      res.json(await auth.login(parse(loginSchema, req.body)));
    },
    me(req: Request, res: Response) {
      res.json({ user: requireUser(req) });
    },
  };
}
