import 'dotenv/config';

export interface AppConfig {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const jwtSecret = env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be set to a string of at least 16 characters');
  }
  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? 'data/event-booking.db',
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '7d',
    corsOrigin: env.CORS_ORIGIN ?? 'http://localhost:5173',
  };
}
