# AI_CONTEXT.md — CarePilot

> **Read this file first, before touching any code.** It is the single source of truth for
> architecture decisions, conventions, and current state. Keep it updated as the system evolves —
> a fresh session with no prior conversation history must be able to resume correctly from this
> file alone.

Last updated: 2026-07-30 (initial scaffold)

---

## 1. Product Summary

CarePilot is a clinic management system for a **single doctor's practice**: appointments,
patients, prescriptions, payments/invoices, reports, and settings. Fully bilingual
(English/Arabic, with RTL for Arabic). Currency is **EGP**.

## 2. Tech Stack & Versions

| Layer | Technology | Notes |
|---|---|---|
| Frontend | React 19 + Vite 8 + TypeScript ~6 | `npm create vite -- --template react-ts` base |
| Styling | Tailwind CSS v4 | logical properties for RTL (see §7) |
| i18n | react-i18next + i18next-browser-languagedetector | `en.json` / `ar.json` |
| Charts | Recharts | bar/pie; heatmap is hand-rolled CSS grid |
| Backend | Hono on Bun | Bun 1.3.x |
| DB driver | `Bun.sql` (native, built into Bun) | tagged-template, parameterized, pooled |
| Database | PostgreSQL 16 | `pg_trgm` extension enabled |
| Auth | JWT access token + rotating opaque refresh token | see §6 |
| Password hashing | `Bun.password` (bcrypt algorithm, built into Bun) | no extra native dep |
| Validation | Zod | all request bodies validated backend-side |
| Migrations | Plain versioned SQL files + custom runner | see §5 |
| Containerization | Docker, one Dockerfile per service + root `docker-compose.yml` | see §8 |

## 3. Folder Structure

```
CarePilot/
  AI_CONTEXT.md          <- this file
  README.md               <- root: overview, docker-compose usage, ports, env reference
  docker-compose.yml
  .env.example
  data/postgres/          <- bind-mounted PG data dir (gitignored)
  backend/
    README.md
    Dockerfile
    src/
      index.ts            <- server entrypoint
      app.ts               <- Hono app assembly (middleware + routes)
      router.ts             <- mounts all module routers under /api/v1
      config/env.ts          <- zod-validated env loader
      db/
        client.ts            <- Bun.sql singleton
        migrate.ts            <- migration runner
        seed.ts               <- idempotent seed script
        migrations/*.sql       <- numbered migration files
      middleware/
        auth.middleware.ts
        error.middleware.ts
      lib/
        response.ts           <- { data, error } envelope helpers
        jwt.ts
        password.ts
        http-error.ts
        pagination.ts
      modules/
        auth/ settings/ patients/ appointments/ prescriptions/ invoices/ dashboard/ reports/
          each: routes.ts, controller.ts, service.ts, repository.ts, schema.ts
      types/index.ts
  frontend/
    README.md
    Dockerfile
    public/config.js        <- runtime API base URL, overwritten by container entrypoint
    src/
      main.tsx  App.tsx
      i18n/ index.ts, locales/{en,ar}.json
      app/ routes.tsx (ProtectedRoute), providers.tsx
      theme/colors.ts         <- statusColors + chart palette (single source of truth)
      components/ui/          <- Button, Card, Badge, Table, Modal, Input, Select, Drawer, StatCard
      components/layout/       <- AppShell, Sidebar, Topbar, MobileDrawer, LanguageSwitcher
      features/
        auth/ dashboard/ patients/ appointments/ prescriptions/ payments/ reports/ settings/
          each: page(s), components/, api.ts, hooks.ts
      lib/ apiClient.ts, formatters.ts
      styles/ index.css, print.css
      types/api.ts
```

## 4. Database Schema

Internal PKs are `bigserial`. Human-facing display IDs (`P-0001`, `A-0001`, `RX-0001`,
`INV-0001`) are separate unique `varchar` columns generated via a Postgres `SEQUENCE` +
column `DEFAULT` expression — atomic under concurrency, never client-concatenated. Status/type
fields use `varchar` + `CHECK` constraints rather than native Postgres enums (simpler forward-only
migrations). Age is never stored — always computed from `date_of_birth`.

```
users                  id, email (unique), password_hash, full_name, role (doctor|admin), timestamps
refresh_tokens         id, user_id -> users, token_hash (sha256, unique), expires_at, revoked_at, created_at
settings               singleton row (id=1): clinic_name, doctor_name, specialty, license_number,
                       address, phone, logo_url, working_hours_from/to, default_duration_minutes,
                       default_price, days_off (smallint[]), prescription_footer_text, updated_at
patients               id, file_no (P-0001, unique), full_name, gender, date_of_birth, mobile,
                       chronic_conditions (text[]), notes, timestamps
appointments           id, appointment_no (A-0001, unique), patient_id -> patients,
                       appointment_date, appointment_time, type (new_visit|follow_up|consultation),
                       price, status (booked|attended|no_show|cancelled), notes, timestamps
prescriptions          id, prescription_no (RX-0001, unique), patient_id -> patients,
                       appointment_id -> appointments (nullable), prescribed_date,
                       general_instructions, timestamps
prescription_items     id, prescription_id -> prescriptions, drug_name, dosage,
                       frequency (once_daily|twice_daily|three_times_daily),
                       duration (5_days|1_week|2_weeks|1_month),
                       instructions (before_meals|after_meals|with_meals), sort_order
invoices               id, invoice_no (INV-0001, unique), patient_id -> patients,
                       appointment_id -> appointments (nullable), invoice_date, service, amount,
                       paid_amount, payment_method (cash|card|bank_transfer),
                       status (paid|partial|unpaid), timestamps
schema_migrations      version (PK), applied_at   <- migration runner bookkeeping
```

Relationships: `patients 1—N {appointments, prescriptions, invoices}`;
`appointments 1—0..1 prescriptions` and `1—0..1 invoices` (nullable FK, set on
"Convert to Prescription" / invoice creation from an appointment);
`prescriptions 1—N prescription_items`; `users 1—N refresh_tokens`.
`settings` has no FKs — read by all modules for configurable defaults.

## 5. Migrations

Plain versioned SQL files in `backend/src/db/migrations/000N_description.sql`, applied in order
by `backend/src/db/migrate.ts`. The runner ensures a `schema_migrations` table exists, diffs
applied versions, and runs each pending file inside `sql.begin()` for transactional safety.
**Forward-only** — no auto-generated `down` migrations; a mistake is corrected with a new
migration file, not by editing an already-applied one. Chosen over node-pg-migrate/drizzle to
avoid a second Postgres driver or a schema-as-code layer disconnected from the hand-written
repository queries (see §6 access layer).

Run manually: `cd backend && bun run migrate`. Docker entrypoint runs it automatically before
starting the server.

## 6. Backend Conventions

- **Layering** (SQL only ever appears in repositories):
  `routes (Hono, zod-validated) → controller → service → repository → Bun.sql → Postgres`
- **DB access**: raw `Bun.sql` tagged-template queries (parameterized, pooled, `sql.begin()` for
  transactions) wrapped in hand-written repository functions (`findById`, `list(filters)`,
  `create`, `update`, `remove`). No ORM/query-builder. Row/DTO types are hand-kept in
  `src/types/` — no codegen step, so keep them in sync manually when a migration changes a table.
- **API**: RESTful, versioned under `/api/v1/...`. Response envelope:
  ```json
  { "data": <payload or null>, "error": null | { "code": string, "message": string } }
  ```
  Proper HTTP status codes (200/201/204, 400 validation, 401 auth, 404 not found, 409 conflict, 500).
- **Validation**: every request body validated with Zod in the route/controller layer before any
  service/repository call.
- **Auth**:
  - `POST /api/v1/auth/login` — verifies `Bun.password.verify` against stored hash, issues an
    access JWT (20 min expiry, `JWT_SECRET`-signed, payload `{ sub, role }`) and sets an opaque
    refresh token (30 day expiry) as an `httpOnly` cookie. The refresh token is sha256-hashed
    before being stored in `refresh_tokens` (raw value never persisted), so it is revocable.
  - `POST /api/v1/auth/refresh` — validates the refresh cookie against the stored hash +
    expiry + revoked state, **rotates** it (new token issued, old row revoked), returns a new
    access token.
  - `POST /api/v1/auth/logout` — revokes the refresh token row.
  - **Trade-off documented**: a single long-lived token would be simpler for a one-doctor app,
    but a stolen long-lived token would be unrevocable; the rotating-refresh approach costs one
    extra module and is worth it for "production-grade" expectations.
  - `middleware/auth.middleware.ts` validates the access JWT on every clinic-data route
    (appointments, patients, prescriptions, invoices, dashboard, reports, settings) and returns
    401 on missing/invalid/expired tokens — no silent fallback.
- **Auto-generated IDs**: native Postgres sequences + column `DEFAULT` (see §4). Atomic,
  lock-free under concurrent inserts. Gaps are possible (rolled-back transactions still consume a
  sequence value) — acceptable since these are **display** IDs only, never used as FKs.
- **CORS**: Hono `cors()` configured with an explicit `FRONTEND_ORIGIN` env var (never `*`) and
  `credentials: true`, required for the httpOnly refresh cookie to work cross-port in Docker.

## 7. Frontend Conventions

- **Token storage**: refresh token is an `httpOnly` cookie set by the backend
  (`SameSite=Lax`, `Secure` gated by `COOKIE_SECURE` env — off for local http dev). The access
  token is kept **in memory only** (React context), never localStorage/sessionStorage. On a hard
  page reload, app bootstrap silently calls `/api/v1/auth/refresh` (cookie sent automatically)
  before rendering protected routes. **Trade-off documented**: this avoids JWT-in-localStorage
  XSS exposure at the cost of one extra round-trip on hard refresh.
- **API client** (`src/lib/apiClient.ts`): all requests use `credentials: 'include'`; a 401 triggers
  one silent `/auth/refresh` + retry before surfacing the error.
- **Feature-based structure**: `src/features/<module>/` owns its page(s), components, API calls,
  and hooks. Shared primitives only in `src/components/ui/`. No generic dumping-ground
  `components/`/`pages/` folders.
- **i18n**: `react-i18next`, translation files `src/i18n/locales/en.json` / `ar.json`, nested by
  feature namespace (`common`, `nav`, `auth`, `dashboard`, `appointments`, `patients`,
  `prescriptions`, `payments`, `reports`, `settings`). No hardcoded user-facing strings, no inline
  language conditionals — always `t('namespace.key')`. Selected language persisted to
  `localStorage['carepilot_lang']` via `i18next-browser-languagedetector`.
- **RTL propagation**: a single `useLanguage()` hook sets `document.documentElement.dir`/`lang`
  whenever `i18n.language` changes — the *only* place direction is decided. Tailwind uses logical
  properties (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`, `border-s`) instead of
  `ml-`/`mr-` everywhere, so flipping `dir` alone re-flows layout correctly. `rtl:`/`ltr:` Tailwind
  variants are reserved for exactly two known exception classes: **icon mirroring** (chevrons/
  arrows) and **flex-direction** on a couple of nav/table components — call these out explicitly
  if you add a new one. Print views inherit `dir` from the same `documentElement` attribute, no
  separate print-RTL ruleset needed.
- **Dates**: locale-aware via `Intl.DateTimeFormat('ar-EG'|'en-EG', ...)`, wrapped in
  `src/lib/formatters.ts`. Never hand-format dates inline in components.
- **Status colors**: single source of truth `src/theme/colors.ts` exports the `statusColors` map
  (appointment + invoice statuses) and chart palette hex constants. Imported by both
  `tailwind.config.ts` and chart components (Recharts `fill` props) — badges and charts never
  drift apart. Mapping: Attended→good green, No-Show→critical red, Cancelled→muted,
  Booked→info blue; Paid→good, Partial→warning, Unpaid→critical.
- **Charts**: Recharts for bar/pie (`ResponsiveContainer` handles mobile reflow). Busiest-hours
  heatmap is a hand-rolled CSS grid using the sequential blue ramp (no lightweight matrix-heatmap
  library was a good fit).
- **Print views**: `PrescriptionPrintView`, `InvoicePrintView`, `ReportPrintView` render as
  **standalone routes with no `AppShell`** (sidebar/topbar never enter the DOM), rather than
  relying solely on `@media print` to hide shared chrome. Any in-page "Print" trigger button
  carries a `.no-print` class hidden via `src/styles/print.css`.
- **Responsive**: Tailwind responsive utilities (`sm:`/`md:`/`lg:`) throughout, no fixed pixel
  widths. Tables degrade to horizontal scroll or stacked cards below `md`. Nav collapses to a
  mobile drawer below `md`. Dashboard stat cards/charts reflow to a single column below `sm`.

## 8. Docker / Infrastructure

Three services in root `docker-compose.yml`:

| Service | Image/Build | Container Port | Host Port (default) |
|---|---|---|---|
| `db` | `postgres:16-alpine` | 5432 | 5432 |
| `backend` | `./backend/Dockerfile` (Bun base image) | 3000 | 3000 |
| `frontend` | `./frontend/Dockerfile` (multi-stage Vite build → static server) | 80 | 8080 |

- **Persistence**: `db` bind-mounts `./data/postgres:/var/lib/postgresql/data` (gitignored).
- **Credentials**: `postgres` / `postgres` / db `carepilot`, via root `.env` (gitignored) +
  `.env.example` (committed). Compose auto-loads root `.env` for `${VAR}` interpolation.
- **Backend startup**: `depends_on: db` with `condition: service_healthy`
  (`pg_isready` healthcheck); entrypoint runs `bun run migrate` → `bun run seed` (idempotent,
  no-op if data already exists) → `bun run start`.
- **Frontend API base URL**: **runtime-injected**, not baked into the Vite build. The container
  entrypoint writes `frontend/public/config.js` from the `API_BASE_URL` env var at container
  start, exposed as `window.__APP_CONFIG__.API_BASE_URL` and loaded by `index.html` before the
  app bundle. This keeps the built image portable across environments without a rebuild.
- Frontend has no `depends_on: backend` — it serves static assets independent of API availability.

## 9. Dependency Security Notes

- `react-router-dom@7.18.2` (latest at build time) has one open `npm audit` advisory,
  [GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2) — a CSRF bypass
  specific to React Router's **RSC (React Server Components) mode with server Actions**.
  CarePilot's frontend is a plain client-side Vite SPA (`<BrowserRouter>`, no RSC bundler
  integration, no server Actions), so this advisory's attack surface doesn't exist in this app.
  Older 7.x versions carry strictly worse, non-RSC-scoped advisories (an unauthenticated RCE via
  vendored `turbo-stream` deserialization, and XSS via open redirects), so the latest version was
  kept rather than downgraded. Re-check `npm audit` when upgrading react-router-dom in the future.

## 11. Open TODOs / Known Gaps

- `embedded-postgres`-based local verification: to be attempted during backend build since this
  build environment has no Docker/Postgres/root access; if it doesn't work, backend modules are
  verified statically (type-check + code review) and this is flagged explicitly rather than
  claimed as tested.
- No automated test suite yet (unit/integration) — out of scope for this initial build per the
  spec's Definition of Done, which asks for manual verification instead.
- Logo upload (Settings) — initial implementation likely stores to a local `uploads/` volume;
  revisit if cloud storage is ever needed.
- `down` migrations are not written — see §5 trade-off.

## 12. API Route Map

Verified end-to-end against a real (ephemeral, embedded) Postgres instance during the build —
28/28 smoke-test assertions passing, including auth rotation/401s, all module CRUD, aggregation
endpoints, and the danger-zone reset restarting display-ID sequences correctly.

| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/api/v1/health` | Liveness check | none |
| POST | `/api/v1/auth/login` | Login, issues access JWT + refresh cookie | none |
| POST | `/api/v1/auth/refresh` | Rotate refresh cookie, issue new access JWT | refresh cookie |
| POST | `/api/v1/auth/logout` | Revoke refresh token | refresh cookie |
| GET | `/api/v1/auth/me` | Current user's display info (id/email/fullName/role) — used after a silent refresh on hard reload since `/refresh` itself only returns a token | JWT |
| GET | `/api/v1/settings` | Get clinic/appointment/prescription settings | JWT |
| PUT | `/api/v1/settings` | Partial-update settings (merged server-side) | JWT |
| POST | `/api/v1/settings/reset-all-data` | **Destructive**: truncates patients/appointments/prescriptions/invoices in one transaction, restarts display-ID sequences. Requires `{ confirm: "RESET" }` | JWT |
| GET | `/api/v1/patients` | List patients — `search` (name/mobile/file_no), `gender`, `minAge`, `maxAge`, `page`, `pageSize` | JWT |
| POST | `/api/v1/patients` | Create patient | JWT |
| GET | `/api/v1/patients/:id` | Get patient (includes computed `age`) | JWT |
| PUT | `/api/v1/patients/:id` | Partial-update patient | JWT |
| DELETE | `/api/v1/patients/:id` | Delete patient | JWT |
| GET | `/api/v1/appointments` | List — `search` (patient name), `date`, `dateFrom`/`dateTo` (calendar view), `status`, `patientId`, `page`, `pageSize`. Rows include `patient_full_name`/`patient_file_no` | JWT |
| POST | `/api/v1/appointments` | Create — `price` defaults to `settings.default_price` if omitted | JWT |
| GET | `/api/v1/appointments/:id` | Get appointment | JWT |
| PUT | `/api/v1/appointments/:id` | Partial-update (incl. status transitions) | JWT |
| DELETE | `/api/v1/appointments/:id` | Delete appointment | JWT |
| GET | `/api/v1/prescriptions` | List — `patientId`, `search` (patient name), `page`, `pageSize`. Rows include `medications_count` | JWT |
| POST | `/api/v1/prescriptions` | Create with `items[]` (transactional insert) | JWT |
| GET | `/api/v1/prescriptions/:id` | Get prescription incl. `items[]` (for view/print/duplicate — duplicate is a client-side GET-then-POST, no dedicated endpoint) | JWT |
| PUT | `/api/v1/prescriptions/:id` | Update; `items[]` if provided fully replaces existing items (transactional delete+reinsert) | JWT |
| DELETE | `/api/v1/prescriptions/:id` | Delete prescription (cascades items) | JWT |
| GET | `/api/v1/invoices` | List — `patientId`, `search`, `status`, `dateFrom`/`dateTo`, `page`, `pageSize` | JWT |
| POST | `/api/v1/invoices` | Create invoice | JWT |
| GET | `/api/v1/invoices/summary` | Current-month summary: total revenue/collected/uncollected, average visit price | JWT |
| GET | `/api/v1/invoices/:id` | Get invoice | JWT |
| PUT | `/api/v1/invoices/:id` | Partial-update invoice | JWT |
| PATCH | `/api/v1/invoices/:id/status` | Update payment status (`paid` auto-fills `paidAmount` to full `amount` unless explicitly given) | JWT |
| DELETE | `/api/v1/invoices/:id` | Delete invoice | JWT |
| GET | `/api/v1/dashboard/summary` | Today's stat cards: patients seen, upcoming count, revenue, cancelled count | JWT |
| GET | `/api/v1/dashboard/revenue-last-7-days` | Bar chart data, 7 entries incl. zero-revenue days | JWT |
| GET | `/api/v1/dashboard/appointment-status-distribution` | Pie chart data, today's appointments by status | JWT |
| GET | `/api/v1/dashboard/latest-appointments?limit=5` | Latest-appointments widget | JWT |
| GET | `/api/v1/reports/summary?dateFrom&dateTo` | Total patients/revenue, daily average revenue, attendance vs no-show rate | JWT |
| GET | `/api/v1/reports/daily-revenue?dateFrom&dateTo` | Bar chart data | JWT |
| GET | `/api/v1/reports/new-vs-returning?dateFrom&dateTo` | Bar chart data (per-day new vs returning patient counts) | JWT |
| GET | `/api/v1/reports/payment-methods?dateFrom&dateTo` | Pie chart data | JWT |
| GET | `/api/v1/reports/busiest-hours?dateFrom&dateTo` | Heatmap data, grouped by hour-of-day | JWT |

**Known gotcha documented for future sessions**: Bun.sql parses Postgres `date` columns into
native JS `Date` objects. Re-using a value fetched from the DB (e.g. a partial-update's "current"
row) directly as a query parameter serializes via `Date.prototype.toString()` (locale format),
which Postgres's `date` parser rejects. Every repository normalizes `date`-typed columns back to
`"YYYY-MM-DD"` strings immediately after each query via `lib/sql-dates.ts#toDateOnlyString` —
apply the same pattern to any new module with a `date` column.
