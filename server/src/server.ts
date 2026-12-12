import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { openDatabase } from './db/connection.js';

const config = loadConfig();
const db = openDatabase(config.databasePath);
const app = createApp({
  db,
  config,
  authRateLimit: { windowMs: 15 * 60 * 1000, max: 50 },
});

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
