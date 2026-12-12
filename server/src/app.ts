import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import type Database from 'better-sqlite3';
import type { AppConfig } from './config/env.js';
import { createAuthController } from './controllers/authController.js';
import { createBookingController } from './controllers/bookingController.js';
import { createEventController } from './controllers/eventController.js';
import { createAuthenticate, requireRole } from './middleware/auth.js';
import { createBookingRepository } from './repositories/bookingRepository.js';
import { createEventRepository } from './repositories/eventRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createBookingRouter } from './routes/bookingRoutes.js';
import { createEventRouter } from './routes/eventRoutes.js';
import { createAuthService } from './services/authService.js';
import { createBookingService } from './services/bookingService.js';
import { createEventService } from './services/eventService.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export interface AppDependencies {
  db: Database.Database;
  config: AppConfig;
  /** Clock used for all time-based business rules; injectable for tests. */
  now?: () => Date;
  /** Throttles login and registration per client IP. Disabled when omitted. */
  authRateLimit?: { windowMs: number; max: number };
}

export function createApp(deps: AppDependencies): Express {
  const now = deps.now ?? (() => new Date());
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: deps.config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const users = createUserRepository(deps.db);
  const authService = createAuthService(users, deps.config);
  const authenticate = createAuthenticate(authService, users);

  if (deps.authRateLimit) {
    const limiter = rateLimit({
      windowMs: deps.authRateLimit.windowMs,
      limit: deps.authRateLimit.max,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      handler: (_req, res) => {
        res.status(429).json({
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many attempts. Please wait a few minutes and try again.',
          },
        });
      },
    });
    app.post(['/api/auth/login', '/api/auth/register'], limiter);
  }

  app.use('/api/auth', createAuthRouter(createAuthController(authService), authenticate));

  const events = createEventRepository(deps.db);
  const eventService = createEventService(events, now);
  const bookingService = createBookingService(
    deps.db,
    createBookingRepository(deps.db),
    events,
    now,
  );
  const bookingController = createBookingController(bookingService);
  app.use(
    '/api/events',
    createEventRouter(
      createEventController(eventService),
      bookingController,
      authenticate,
      requireRole('admin'),
    ),
  );
  app.use('/api/bookings', createBookingRouter(bookingController, authenticate));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
