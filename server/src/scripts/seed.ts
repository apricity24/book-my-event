import { loadConfig } from '../config/env.js';
import { openDatabase } from '../db/connection.js';
import { seedAdmin, seedDemoEvents } from './seedData.js';

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (see server/.env.example) before seeding.');
  process.exit(1);
}

const config = loadConfig();
const db = openDatabase(config.databasePath);

await seedAdmin(db, {
  name: ADMIN_NAME ?? 'Site Admin',
  email: ADMIN_EMAIL,
  password: ADMIN_PASSWORD,
});
console.log(`Admin account ready: ${ADMIN_EMAIL.toLowerCase()}`);

const added = seedDemoEvents(db);
console.log(added > 0 ? `Added ${added} demo events.` : 'Events already exist; none added.');
db.close();
