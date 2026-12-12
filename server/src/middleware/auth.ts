import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';
import type { PublicUser, Role, UserRepository } from '../repositories/userRepository.js';
import { toPublicUser } from '../repositories/userRepository.js';
import type { AuthService } from '../services/authService.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: PublicUser;
  }
}

export function createAuthenticate(auth: AuthService, users: UserRepository): RequestHandler {
  return (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw AppError.unauthorized();
    const { userId } = auth.verifyToken(header.slice('Bearer '.length));
    const record = users.findById(userId);
    if (!record) throw AppError.unauthorized('Your session is invalid or has expired');
    req.user = toPublicUser(record);
    next();
  };
}

/** The role is read from the database, not the token, so demotions apply immediately. */
export const requireRole =
  (role: Role): RequestHandler =>
  (req, _res, next) => {
    if (req.user?.role !== role) throw AppError.forbidden();
    next();
  };

export const requireUser = (req: { user?: PublicUser }): PublicUser => {
  if (!req.user) throw AppError.unauthorized();
  return req.user;
};
