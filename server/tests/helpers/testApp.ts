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
  /** Moves the application clock; defaults to the real time. */
  setNow: (date: Date | null) => void;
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
  let fixedNow: Date | null = null;
  const app = createApp({ db, config, now: () => fixedNow ?? new Date() });
  return {
    app,
    db,
    config,
    setNow: (date) => {
      fixedNow = date;
    },
    cleanup: () => {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
