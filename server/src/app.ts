import cors from 'cors';
import express, { type Express } from 'express';
import type Database from 'better-sqlite3';
import type { AppConfig } from './config/env.js';
import { createAuthController } from './controllers/authController.js';
import { createEventController } from './controllers/eventController.js';
import { createAuthenticate, requireRole } from './middleware/auth.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createEventRouter } from './routes/eventRoutes.js';
import { createAuthService } from './services/authService.js';
import { createEventService } from './services/eventService.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export interface AppDependencies {
  db: Database.Database;
  config: AppConfig;
  /** Clock used for all time-based business rules; injectable for tests. */
  now?: () => Date;
}

export function createApp(deps: AppDependencies): Express {
  const now = deps.now ?? (() => new Date());
  const app = express();
  app.use(cors({ origin: deps.config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const users = createUserRepository(deps.db);
  const authService = createAuthService(users, deps.config);
  const authenticate = createAuthenticate(authService, users);

  app.use('/api/auth', createAuthRouter(createAuthController(authService), authenticate));

  const events = createEventRepository(deps.db);
  const eventService = createEventService(events, now);
  app.use(
    '/api/events',
    createEventRouter(createEventController(eventService), authenticate, requireRole('admin')),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
