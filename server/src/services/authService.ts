import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AppConfig } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import {
  toPublicUser,
  type PublicUser,
  type Role,
  type UserRepository,
} from '../repositories/userRepository.js';
import type { LoginInput, RegisterInput } from '../validation/authSchemas.js';

const BCRYPT_ROUNDS = 10;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export interface TokenPayload {
  userId: number;
  role: Role;
}

export function createAuthService(users: UserRepository, config: AppConfig) {
  const issueToken = (user: PublicUser) =>
    jwt.sign({ role: user.role }, config.jwtSecret, {
      subject: String(user.id),
      expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });

  return {
    async register(input: RegisterInput): Promise<AuthResult> {
      if (users.findByEmail(input.email)) {
        throw AppError.conflict('EMAIL_TAKEN', 'An account with this email already exists');
      }
      const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
      const record = users.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: 'user',
      });
      const user = toPublicUser(record);
      return { user, token: issueToken(user) };
    },

    async login(input: LoginInput): Promise<AuthResult> {
      const record = users.findByEmail(input.email);
      const valid = record ? await bcrypt.compare(input.password, record.passwordHash) : false;
      if (!record || !valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
      }
      const user = toPublicUser(record);
      return { user, token: issueToken(user) };
    },

    verifyToken(token: string): TokenPayload {
      try {
        const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
        return { userId: Number(payload.sub), role: payload.role as Role };
      } catch {
        throw AppError.unauthorized('Your session is invalid or has expired');
      }
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
