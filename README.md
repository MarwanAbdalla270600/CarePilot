# CarePilot

A bilingual (Arabic/English) clinic management system for a single-doctor practice — appointments,
patients, prescriptions, payments, and reports. Currency: EGP.

See [`AI_CONTEXT.md`](./AI_CONTEXT.md) for full architecture decisions, DB schema, API route map,
and conventions.

## Architecture

```
                    ┌─────────────────────┐
   Browser  ───────▶│   frontend (Vite    │
   :8080            │   build + static    │
                     │   server), :80      │
                     └──────────┬──────────┘
                                │ REST /api/v1 (JSON, credentials: include)
                                ▼
                     ┌─────────────────────┐
                     │   backend (Hono     │
                     │   on Bun), :3000     │
                     └──────────┬──────────┘
                                │ Bun.sql
                                ▼
                     ┌─────────────────────┐
                     │  db (postgres:16),   │
                     │  :5432, bind-mounted │
                     │  ./data/postgres     │
                     └─────────────────────┘
```

## Running everything with Docker

```bash
cp .env.example .env
docker-compose up --build
```

| Service | URL | Notes |
|---|---|---|
| Frontend | http://localhost:8080 | React app |
| Backend API | http://localhost:3000/api/v1 | Hono API |
| Postgres | localhost:5432 | user/pass `postgres`/`postgres`, db `carepilot` |

Data persists across `docker-compose down && docker-compose up` in `./data/postgres`.

### Default dev login

Seeded automatically on first run:

- **Email:** `doctor@carepilot.dev`
- **Password:** `ChangeMe123!`

> **This is a dev-only seeded account. Change the password (or remove the seed) before any real
> use.**

## Environment variables

See `.env.example` at the repo root. Key variables:

| Variable | Purpose |
|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Postgres credentials/db name |
| `DATABASE_URL` | Backend's Postgres connection string |
| `JWT_SECRET` | Signs access tokens — change in any non-dev environment |
| `COOKIE_SECURE` | `true` to require HTTPS for the refresh cookie (set `true` outside local dev) |
| `FRONTEND_ORIGIN` | Allowed CORS origin for the backend |
| `API_BASE_URL` | Backend URL the frontend container is told to call at runtime |

## Local development (without Docker)

See [`backend/README.md`](./backend/README.md) and [`frontend/README.md`](./frontend/README.md).

## Modules

Dashboard · Appointments · Patients · Prescriptions · Payments · Reports · Settings — see
`AI_CONTEXT.md` §API Route Map for the full endpoint list as each module is built.
