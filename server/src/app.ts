import cors from 'cors';
import express, { type Express } from 'express';
import type Database from 'better-sqlite3';
import type { AppConfig } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export interface AppDependencies {
  db: Database.Database;
  config: AppConfig;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();
  app.use(cors({ origin: deps.config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
