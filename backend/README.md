# CarePilot Backend

Hono API server running on Bun, backed by PostgreSQL via `Bun.sql`. See the repo root
[`AI_CONTEXT.md`](../AI_CONTEXT.md) for the full API route map, DB schema, and conventions.

## Local development (without Docker)

Requires Bun 1.3+ and a running Postgres instance.

```bash
bun install

# Copy and fill in env vars (needs at least DATABASE_URL and JWT_SECRET)
cp .env.example .env

bun run migrate   # applies pending migrations
bun run seed       # idempotent — seeds a default doctor user + sample data
bun run dev        # starts the API with --watch on http://localhost:3000
```

## Scripts

| Script | Purpose |
|---|---|
| `bun run dev` | Start the server with file-watch reload |
| `bun run start` | Start the server (no watch) — used by the Docker entrypoint |
| `bun run migrate` | Apply any pending SQL migrations in `src/db/migrations/` |
| `bun run seed` | Seed a default doctor user + sample patients/appointments/prescriptions/invoices (no-op if data already exists) |

## Folder structure

```
src/
  index.ts, app.ts, router.ts     Server entrypoint, Hono app assembly, route mounting
  config/env.ts                    Zod-validated environment loader
  db/
    client.ts                      Bun.sql connection pool singleton
    migrate.ts, seed.ts             Migration runner, seed script
    migrations/*.sql                Numbered, forward-only migration files
  middleware/                       auth.middleware.ts, error.middleware.ts
  lib/                              response envelope, jwt, password, http-error, pagination helpers
  modules/
    auth/ settings/ patients/ appointments/ prescriptions/ invoices/ dashboard/ reports/
      each: routes.ts, controller.ts, service.ts, repository.ts, schema.ts
  types/index.ts                    Hand-typed DB row interfaces
```

Layering is strict: routes → controller → service → repository → `Bun.sql`. SQL only ever
appears in a module's `repository.ts`.

## API overview

Every route is versioned under `/api/v1`. All clinic-data routes require a
`Authorization: Bearer <accessToken>` header (see `AI_CONTEXT.md` §6 for the auth flow). Full
route-by-route list lives in `AI_CONTEXT.md` §12 and is kept accurate as modules change.

## Environment variables

See `.env.example`. `DATABASE_URL` and `JWT_SECRET` are required; everything else has a
sane local-dev default (see `src/config/env.ts` for the exact schema).
