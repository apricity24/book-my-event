# Doorlist — Event Ticket Booking System

A full-stack event ticket booking application built for the Incubyte TDD kata. Users register, browse
and search upcoming events, book tickets and cancel bookings; admins manage events and capacity.

![Events](docs/screenshots/03-events.png)

## Contents

- [Features](#features) · [Architecture](#architecture) · [Tech stack](#tech-stack)
- [Getting started](#getting-started) · [Environment variables](#environment-variables)
- [API reference](#api-reference) · [Database](#database) · [Business rules](#business-rules)
- [Testing](#testing) · [Screenshots](#screenshots) · [Design notes](#design-notes)
- [Known limitations](#known-limitations) · [My AI Usage](#my-ai-usage)

## Features

**Everyone (after signing in)**

- Register / log in (JWT). Only registration and login are public; every event and booking endpoint requires a token.
- Browse upcoming events; search by name, venue or code; filter by category, date range and price range
  (filters live in the URL so searches are shareable).
- Event detail page and a booking panel with a ticket stepper and live total. The Book button is disabled
  when an event is sold out or has started.
- My Bookings: upcoming vs. past/cancelled, a confirmed cancel flow, and "Add to calendar" (.ics download).
- Account menu (name, email, role, shortcuts, sign out), show/hide password and a strength hint on sign-up.

**Admins**

- Create, edit and delete events, and add seats. The admin table lists past events too.

## Architecture

```
event-booking/
├── server/                     Express + TypeScript API
│   ├── src/
│   │   ├── routes/             URL → controller wiring
│   │   ├── controllers/        HTTP concerns only (parse input, shape response)
│   │   ├── services/           business rules (booking, cancellation, auth)
│   │   ├── repositories/       all SQL
│   │   ├── validation/         Zod schemas
│   │   ├── middleware/         authenticate, requireRole, error handler
│   │   ├── db/                 schema + connection
│   │   └── scripts/            seed script
│   └── tests/                  Supertest API tests (one file per feature)
├── client/                     React + Vite + Tailwind SPA
│   └── src/
│       ├── api/                fetch wrapper and typed endpoint functions
│       ├── components/ui/      design primitives (Button, Field, Modal, Toast, …)
│       ├── features/           events, bookings, admin (components + query hooks)
│       └── pages/
├── e2e/journey.mjs             manual browser journey (Playwright + Chrome)
└── docs/                       screenshots, test report
```

Key decisions:

- **No overselling.** Booking and cancellation run in `BEGIN IMMEDIATE` SQLite transactions with a conditional
  `UPDATE … WHERE seats_available >= n`. A `CHECK (seats_available >= 0)` constraint is the backstop.
  Tests fire 20 concurrent requests, including across two separate database connections.
- **Money is stored as integer cents**; the API exposes decimal prices.
- **Roles are never client-supplied.** Registration always creates a `user`; admins come from the seed script.
  The role is read from the database on every request, so demotions apply immediately.
- **Injectable clock** (`createApp({ now })`) makes the "event already started" rules testable.
- **Booking history is preserved.** Events with any booking cannot be deleted (HTTP 409), enforced in the
  service and by `ON DELETE RESTRICT`.

## Tech stack

| Area     | Choices                                                                                   |
| -------- | ----------------------------------------------------------------------------------------- |
| Backend  | Node.js, TypeScript, Express 5, better-sqlite3 (SQLite file), Zod, jsonwebtoken, bcryptjs |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, lucide-react    |
| Testing  | Vitest, Supertest, React Testing Library, V8 coverage                                     |
| Quality  | ESLint (typescript-eslint), Prettier, GitHub Actions CI                                   |
| Security | helmet headers, per-IP rate limit on login and registration, bcrypt hashing, Zod input    |

`bcryptjs` (pure JavaScript) was chosen over native `bcrypt` to avoid a second native build step.

## Getting started

Requirements: Node.js 20+ (developed on 24) and npm.

```bash
npm install                      # installs both workspaces

cp server/.env.example server/.env
# edit server/.env: set JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD

npm run seed -w server           # creates the admin account and 9 demo events
npm run dev:server               # API on http://localhost:4000
npm run dev:client               # app on http://localhost:5173 (proxies /api to the API)
```

Sign in with the admin credentials you put in `.env`, or register a normal account.

Production build: `npm run build`, then `npm start -w server` (serve `client/dist` with any static host and
route `/api` to the server).

> dotenv treats `#` as a comment start — quote any password containing one.

## Environment variables

`server/.env` (see `server/.env.example`; `.env` is git-ignored):

| Variable                                      | Default                 | Purpose                             |
| --------------------------------------------- | ----------------------- | ----------------------------------- |
| `JWT_SECRET`                                  | — (required, ≥16 chars) | Signs tokens                        |
| `JWT_EXPIRES_IN`                              | `7d`                    | Token lifetime                      |
| `PORT`                                        | `4000`                  | API port                            |
| `DATABASE_PATH`                               | `data/event-booking.db` | SQLite file (created automatically) |
| `CORS_ORIGIN`                                 | `http://localhost:5173` | Allowed browser origin              |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | —                       | Used only by the seed script        |

## API reference

All routes are under `/api`. Everything except `/auth/register` and `/auth/login` needs
`Authorization: Bearer <token>`. Errors share one shape:
`{ "error": { "code": "…", "message": "…", "details": { "field": "…" } } }`.

| Method | Path                    | Access | Notes                                                                                           |
| ------ | ----------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| POST   | `/auth/register`        | public | `{ name, email, password }` → `201 { user, token }`; `409 EMAIL_TAKEN`                          |
| POST   | `/auth/login`           | public | `{ email, password }` → `{ user, token }`; `401 INVALID_CREDENTIALS`                            |
| GET    | `/auth/me`              | user   | Current user                                                                                    |
| GET    | `/events`               | user   | Upcoming events, soonest first                                                                  |
| GET    | `/events/search`        | user   | Query: `q`, `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`, `includePast`    |
| GET    | `/events/:id`           | user   |                                                                                                 |
| POST   | `/events`               | admin  | `{ code, name, venue, category, description?, startsAt, price, seats }`; `409 EVENT_CODE_TAKEN` |
| PUT    | `/events/:id`           | admin  | Partial update; `409 EVENT_CODE_TAKEN`                                                          |
| DELETE | `/events/:id`           | admin  | `204`; `409 EVENT_HAS_BOOKINGS`                                                                 |
| POST   | `/events/:id/add-seats` | admin  | `{ seats }`                                                                                     |
| POST   | `/events/:id/book`      | user   | `{ tickets }` → `201 { booking }`; `409 INSUFFICIENT_SEATS` / `EVENT_STARTED`                   |
| GET    | `/bookings/me`          | user   | Own bookings with event details and `canCancel`                                                 |
| POST   | `/bookings/:id/cancel`  | owner  | `403` for others; `409 ALREADY_CANCELLED` / `EVENT_STARTED`                                     |

Categories: `concert`, `conference`, `sports`, `theatre`, `comedy`, `festival`, `workshop`.
`startsAt` is an ISO-8601 timestamp with an offset. Date-only values for `from`/`to` are treated as whole UTC days.

## Database

SQLite (`better-sqlite3`), schema in `server/src/db/schema.ts`, applied on startup.

- `users` — `id`, `name`, `email` (unique, case-insensitive), `password_hash`, `role` (`user|admin`), `created_at`
- `events` — `id`, `code` (unique, case-insensitive), `name`, `venue`, `category`, `description`, `starts_at`,
  `price_cents ≥ 0`, `seats_total`, `seats_available` (`0 ≤ available ≤ total`), timestamps
- `bookings` — `id`, `user_id → users`, `event_id → events (ON DELETE RESTRICT)`, `tickets ≥ 1`,
  `unit_price_cents`, `total_price_cents`, `status` (`confirmed|cancelled`), `booked_at`, `cancelled_at`

## Business rules

Every rule below has tests in `server/tests/`:

- Event codes are unique on create and update.
- Tickets must be a whole number ≥ 1 and ≤ seats available; rejected requests leave seats unchanged.
- Events that have started cannot be booked.
- A booking stores the unit price at booking time and `unit × tickets` as the total, plus timestamp and status.
- Only the owner can cancel, only before the event starts, and only once; cancelling returns the seats.
- Concurrent bookings never oversell.

## Testing

```bash
npm test                              # server + client
npm run test:coverage -w server       # coverage
npm run test:coverage -w client
npm run lint                          # ESLint + Prettier check
npm run build                         # type-check + build both workspaces
```

Latest recorded run (full output in [`docs/test-report.md`](docs/test-report.md)):

| Suite                                            | Result         | Line coverage |
| ------------------------------------------------ | -------------- | ------------- |
| Server (Vitest + Supertest)                      | 109 passed     | 97.0 %        |
| Client (Vitest + Testing Library)                | 74 passed      | 77.9 %        |
| Browser journey (`e2e/journey.mjs`, real Chrome) | 29 / 29 checks | —             |

Client coverage is lower because some presentational components (filters, the event detail page) are verified
through the browser journey rather than unit tests. The journey can run against a throwaway stack with
`BASE_URL` / `SHOT_DIR` and Vite's `API_URL`, so it never has to touch your development database.

CI (`.github/workflows/ci.yml`) runs lint, build and the test suites on every push and pull request.

The backend was developed test-first: the git history shows `test(...)` commits that fail, followed by
`feat(...)` commits that make them pass.

## Screenshots

|                                                     |                                                  |
| --------------------------------------------------- | ------------------------------------------------ |
| ![Login](docs/screenshots/01-login.png)             | ![Filters](docs/screenshots/04-filters.png)      |
| ![Booking](docs/screenshots/06-book-modal.png)      | ![Event](docs/screenshots/07-event-detail.png)   |
| ![My bookings](docs/screenshots/08-my-bookings.png) | ![Cancel](docs/screenshots/09-cancel-dialog.png) |
| ![Admin](docs/screenshots/12-admin.png)             | ![Mobile](docs/screenshots/11-mobile-events.png) |

More in [`docs/screenshots/`](docs/screenshots), including empty, sold-out, duplicate-code and
delete-blocked states.

## Design notes

A warm neutral palette with near-black ink and one ember accent, reserved for primary actions and urgency
cues. Inter carries the interface; Fraunces appears only in a few editorial headings. Radii stay small
(6–10 px), shadows are a three-step scale, and there are no gradients or glass effects.

Events have no photo source, so each category gets deterministic poster artwork (`EventCover`): flat-colour
SVG compositions such as sound rings for concerts, a pitch for sport and curtains for theatre, varied by the
event code. The homepage leads with a featured "next up" event, an icon category bar and image-led cards;
event pages have a poster banner and a raised booking card (a sticky "Book tickets" bar on phones). Every data
view has loading, empty and error states, and forms validate before submitting and map server errors onto
fields.

## Known limitations

- Event artwork is generated, not uploaded; there is no image upload.
- Prices are displayed in USD; there is no payment step (bookings are confirmed immediately).
- Tokens are stored in `localStorage` and are not revocable before expiry.
- No password reset. The login/registration rate limit is per IP and in memory (resets on restart).
- Times are shown in the browser's timezone; date-only search bounds use UTC.
- The booking quantity is capped at 10 per booking in the UI only.
- Admin accounts come from the seed script; there is no admin user-management UI.
- Not deployed.

## My AI Usage

**Tools:** Claude Code (Anthropic's CLI agent, model Claude Sonnet 5.5) was used for the entire project.

**How I used it:**

- Planning: reading the assessment, proposing the architecture and the list of ambiguities (public vs. protected
  endpoints, admin creation, delete-with-bookings behaviour), which I then decided.
- Test-first backend: Claude wrote failing tests for each rule, confirmed them red, and then wrote the minimum
  implementation. Those steps are separate commits.
- Frontend: Claude built the design primitives, pages and component tests; I set the design direction
  (restrained, editorial, no generic dashboard look).
- Verification: it drove a real Chrome session through the full user journey, which surfaced and fixed real bugs.
- Every commit that involved AI carries a `Co-Authored-By: Claude Sonnet 5.5` trailer.

**Bugs found along the way (and fixed):**

- A Zod `.default('')` leaked into partial updates, which would have blanked an event's description on every
  PUT. A test caught it.
- A `#` in a password silently truncated the value in `.env` (dotenv comment syntax); now documented.
- The duplicate-event-code error rendered twice in the form; field errors are now derived, not copied into state.

**Reflection:** _[to be completed by the author in their own words before submission]_

**Chat history:** AI chat history is not included in this repository.
