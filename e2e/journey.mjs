// Manual end-to-end journey. Not part of `npm test`.
// Prerequisites: API on :4000 and Vite on :5173 with a freshly seeded database,
// `npm i --no-save playwright-core`, and Google Chrome installed (path below).
// Usage: node e2e/journey.mjs
// Optional env: BASE_URL (default http://127.0.0.1:5173), SHOT_DIR (default docs/screenshots)
import { chromium } from 'playwright-core';
const OUT = process.env.SHOT_DIR ?? new URL('../docs/screenshots', import.meta.url).pathname;
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173';
const results = [];
const check = (name, ok) => {
  results.push([name, ok]);
  console.log(ok ? 'PASS' : 'FAIL', name);
};

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 860 },
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error' && !m.text().startsWith('Failed to load resource'))
    errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));
const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png` });
const email = `reader${Date.now()}@example.com`;

// Auth gate + register
await page.goto(BASE + '/');
await page.waitForURL('**/login');
check('unauthenticated visit redirects to /login', true);
await shot('01-login');
await page.getByRole('button', { name: 'Sign in' }).click();
check(
  'login shows validation errors',
  await page.getByText('Enter your email address').isVisible(),
);
await page.getByLabel('Email').fill('nobody@example.com');
await page.getByLabel('Password', { exact: true }).fill('wrong-password');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('alert').filter({ hasText: 'Incorrect email or password' }).waitFor();
check('bad credentials show server error', true);
await page.getByRole('link', { name: 'Create an account' }).click();
await page.getByLabel('Full name').fill('Riya Mehta');
await page.getByLabel('Email').fill(email);
await page.getByLabel('Password', { exact: true }).fill('short');
await page.getByRole('button', { name: 'Create account' }).click();
check(
  'register validates password length',
  await page.getByText('Password must be at least 8 characters').first().isVisible(),
);
await shot('02-register-validation');
await page.getByLabel('Password', { exact: true }).fill('a-good-password');
await page.getByRole('button', { name: 'Create account' }).click();
await page.getByRole('heading', { name: 'Find your next night out.' }).waitFor();
check('registration signs the user in', true);
check(
  'no admin nav for regular user',
  (await page.getByRole('link', { name: 'Manage' }).count()) === 0,
);
await page.locator('article').first().waitFor();
check('9 demo events listed', (await page.locator('article').count()) === 9);
await page.waitForTimeout(300);
await shot('03-events');

// Search & filters
await page.getByLabel('Search events').fill('jazz');
await page.waitForFunction(() => document.querySelectorAll('article').length === 1);
check('search "jazz" narrows to 1 event', true);
await page.getByLabel('Search events').fill('');
await page.getByRole('button', { name: 'Conference' }).click();
await page.waitForFunction(() => document.querySelectorAll('article').length === 2);
check('category filter shows 2 conferences', true);
await page.getByRole('button', { name: 'Filters', exact: true }).click();
await page.getByLabel('Max price ($)').fill('150');
await page.waitForFunction(() => document.querySelectorAll('article').length === 1);
check('price filter narrows conferences to 1', true);
await shot('04-filters');
await page.getByRole('button', { name: 'Clear all filters' }).click();
await page.getByLabel('Search events').fill('zzzz-nothing');
await page.getByText('No events match your filters').waitFor();
check('empty state shown for no results', true);
await shot('05-empty-search');
await page.getByRole('button', { name: 'Clear filters' }).click();
await page.waitForFunction(() => document.querySelectorAll('article').length === 9);

// Book from card
await page.getByRole('button', { name: /Book Blue Hour/ }).click();
const dialog = page.getByRole('dialog');
await dialog.getByRole('button', { name: 'Increase tickets' }).click();
check('modal total = 2 x $35', (await dialog.textContent()).includes('$70'));
await shot('06-book-modal');
await dialog.getByRole('button', { name: 'Confirm booking' }).click();
await page.getByText(/Booked 2 tickets/).waitFor();
check('booking confirmed with toast', true);
await page.locator('article', { hasText: 'Blue Hour' }).getByText('118 left').waitFor();
check('availability dropped 120 -> 118', true);

// Detail page booking
await page.getByRole('link', { name: 'Hamlet' }).click();
await page.getByRole('heading', { name: 'Hamlet', level: 1 }).waitFor();
await shot('07-event-detail');
await page.getByRole('button', { name: 'Confirm booking' }).click();
await page.getByText(/Booked 1 ticket\./).waitFor();
check('detail-page booking works', true);

// My bookings + cancel
await page.getByRole('link', { name: 'My bookings' }).click();
await page.getByRole('heading', { name: 'My bookings' }).waitFor();
await page.locator('li', { hasText: 'Blue Hour' }).waitFor();
check(
  'two upcoming bookings listed',
  (await page.locator('ul > li', { hasText: 'Confirmed' }).count()) === 2,
);
await shot('08-my-bookings');
await page.getByRole('button', { name: /Cancel booking for Blue Hour/ }).click();
await shot('09-cancel-dialog');
await page.getByRole('dialog').getByRole('button', { name: 'Cancel booking' }).click();
await page.getByText(/Cancelled your booking/).waitFor();
await page.getByRole('tab', { name: /Past & cancelled/ }).click();
check(
  'cancelled booking moves to history',
  await page
    .locator('li', { hasText: 'Blue Hour' })
    .getByText('Cancelled', { exact: true })
    .isVisible(),
);
await shot('10-bookings-history');
await page.goto(BASE + '/');
await page.locator('article', { hasText: 'Blue Hour' }).getByText('120 left').waitFor();
check('seats restored after cancellation (120)', true);
check(
  'regular user is bounced from /admin',
  await (async () => {
    await page.goto(BASE + '/admin');
    await page.waitForURL(BASE + '/');
    return true;
  })(),
);

// Mobile
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});
const mp = await mobile.newPage();
await mp.goto(BASE + '/login');
await mp.getByLabel('Email').fill(email);
await mp.getByLabel('Password', { exact: true }).fill('a-good-password');
await mp.getByRole('button', { name: 'Sign in' }).click();
await mp.locator('article').first().waitFor();
await mp.waitForTimeout(300);
await mp.screenshot({ path: `${OUT}/11-mobile-events.png` });
check(
  'no horizontal overflow on mobile',
  await mp.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
);
await mp.close();

// Admin
await page.getByRole('button', { name: 'Account menu' }).click();
await page.getByRole('menuitem', { name: 'Sign out' }).click();
await page.waitForURL('**/login');
await page.getByLabel('Email').fill('admin@eventbooking.local');
await page.getByLabel('Password', { exact: true }).fill('AdminPass2026!');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('link', { name: 'Manage' }).click();
await page.getByRole('heading', { name: 'Manage events' }).waitFor();
await page.locator('tbody tr').first().waitFor();
await shot('12-admin');

await page.getByRole('button', { name: 'New event' }).click();
await page.getByRole('button', { name: 'Create event' }).click();
check('create form validates', await page.getByText('Enter a unique event code').isVisible());
await page.getByLabel('Event code').fill('JAZZ-RIV-01');
await page.getByLabel('Name').fill('Duplicate Code Test');
await page.getByLabel('Venue').fill('Test Hall');
await page.getByLabel('Starts').fill('2030-05-01T20:00');
await page.getByLabel('Ticket price ($)').fill('15.50');
await page.getByRole('dialog').getByLabel('Seats', { exact: true }).fill('0');
await page.getByRole('button', { name: 'Create event' }).click();
await page.getByText(/already exists/).waitFor();
check('duplicate code rejected with clear error', true);
await shot('13-admin-duplicate-code');
await page.getByLabel('Event code').fill('SOLD-OUT-1');
await page.getByLabel('Name').fill('Sold Out Showcase');
await page.getByRole('button', { name: 'Create event' }).click();
await page.getByText('Created Sold Out Showcase.').waitFor();
check('admin created an event', true);

// sold-out disabled on listing
await page.getByRole('link', { name: 'Events' }).click();
const soldCard = page.locator('article', { hasText: 'Sold Out Showcase' });
await soldCard.waitFor();
check('sold-out Book button disabled', await soldCard.getByRole('button').isDisabled());
await shot('14-sold-out-card');

// edit, add seats, delete
await page.getByRole('link', { name: 'Manage' }).click();
await page.getByRole('button', { name: 'Edit Sold Out Showcase' }).click();
await page.getByLabel('Name').fill('Showcase (renamed)');
await page.getByRole('button', { name: 'Save changes' }).click();
await page.getByText('Saved changes to Showcase (renamed).').waitFor();
check('admin edited an event', true);
await page.getByRole('button', { name: 'Add seats to Showcase (renamed)' }).click();
await page.getByRole('dialog').getByLabel('Seats to add').fill('25');
await page.getByRole('button', { name: 'Add seats', exact: true }).click();
await page.getByText(/Added 25 seats/).waitFor();
check(
  'admin added seats',
  await page.locator('tr', { hasText: 'Showcase (renamed)' }).getByText('/ 25').isVisible(),
);
await page.getByRole('button', { name: 'Delete Showcase (renamed)' }).click();
await page.getByRole('dialog').getByRole('button', { name: 'Delete event' }).click();
await page.getByText('Deleted Showcase (renamed).').waitFor();
check('admin deleted an event with no bookings', true);
await page.getByRole('button', { name: 'Delete Blue Hour: An Evening of Live Jazz' }).click();
await page.getByRole('dialog').getByRole('button', { name: 'Delete event' }).click();
await page.getByRole('dialog').getByRole('alert').waitFor();
check(
  'delete blocked for event with booking history',
  (await page.getByRole('dialog').textContent()).includes('booking history'),
);
await shot('15-admin-delete-blocked');

check('no browser console errors', errors.length === 0);
if (errors.length) console.log(errors);
await browser.close();
const failed = results.filter(([, ok]) => !ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
