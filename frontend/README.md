# CarePilot Frontend

React 19 + Vite + Tailwind CSS v4 single-page app. See the repo root
[`AI_CONTEXT.md`](../AI_CONTEXT.md) for architecture decisions (i18n/RTL approach, auth token
handling, chart library, print-view design) and the full API route map it talks to.

## Local development (without Docker)

Requires Node 22+ (or Bun) and a running backend (see `../backend/README.md`).

```bash
npm install
npm run dev   # http://localhost:5173
```

The app reads its API base URL at runtime from `public/config.js`
(`window.__APP_CONFIG__.API_BASE_URL`), not from a Vite build-time env var — this is what lets
the same built Docker image be pointed at different backends without a rebuild (see
`AI_CONTEXT.md` §8). The committed `public/config.js` defaults to `http://localhost:3000/api/v1`
for local dev; edit it directly if your backend runs elsewhere.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) then production-build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Folder structure (feature-based, see AI_CONTEXT.md §7)

```
src/
  main.tsx, App.tsx                  Entry point, router/provider wiring
  i18n/                                index.ts (react-i18next init), useLanguageDirection.ts,
                                       locales/{en,ar}.json
  app/                                 routes.tsx, AppShellLayout.tsx
  theme/colors.ts                     Single source of truth: statusColors + chart palette
  components/
    ui/                                Button, Card, Badge, StatusBadge, Input, Select, Textarea,
                                       Modal, Drawer, Pagination, StatCard, TableContainer, icons
    layout/                            AppShell, SidebarNav, LanguageSwitcher
  features/
    auth/ dashboard/ patients/ appointments/ prescriptions/ payments/ reports/ settings/
      each: page(s), components/, api.ts (typed fetch wrappers), print views where applicable
  lib/                                 apiClient.ts (auth/refresh/envelope), formatters.ts,
                                       useAsync.ts, queryString.ts, dateRanges.ts
  styles/                              index.css (Tailwind), print.css (@media print rules)
  types/api.ts                         Shared envelope/pagination types
```

## Conventions worth knowing before editing

- **No hardcoded user-facing strings.** Every label goes through `useTranslation()`'s `t()`,
  with keys added to both `locales/en.json` and `locales/ar.json` together.
- **RTL is automatic.** Don't use `ml-`/`mr-`/`left-`/`right-` Tailwind classes — use the logical
  equivalents (`ms-`/`me-`/`start-`/`end-`) so the layout mirrors correctly when
  `useLanguageDirection()` flips `<html dir>` to `rtl`.
- **Print views** (`*PrintView.tsx`) are mounted as standalone routes with no `AppShell` — see
  `app/routes.tsx`. Any in-page button they render needs a `no-print` class.
- **Auth**: the access token lives in memory only (`lib/apiClient.ts`), never localStorage. A
  hard reload triggers a silent `/auth/refresh` call via the httpOnly cookie before rendering
  protected routes (`features/auth/AuthContext.tsx`).
