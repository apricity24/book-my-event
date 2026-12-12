import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Express } from 'express';
import type Database from 'better-sqlite3';
import { createApp } from '../../src/app.js';
import { openDatabase } from '../../src/db/connection.js';
import type { AppConfig } from '../../src/config/env.js';

export interface TestContext {
  app: Express;
  db: Database.Database;
  config: AppConfig;
  cleanup: () => void;
}

/** Builds an app backed by a throwaway on-disk SQLite file. */
export function createTestContext(): TestContext {
  const dir = mkdtempSync(join(tmpdir(), 'event-booking-'));
  const config: AppConfig = {
    port: 0,
    databasePath: join(dir, 'test.db'),
    jwtSecret: 'test-secret-test-secret',
    jwtExpiresIn: '1h',
    corsOrigin: '*',
  };
  const db = openDatabase(config.databasePath);
  const app = createApp({ db, config });
  return {
    app,
    db,
    config,
    cleanup: () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
