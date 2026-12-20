# classlink-frontend

React web app for ClassLink. Shared rules: `../CLAUDE.md`. Design: `../docs/architecture.md`.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui · TanStack Query · React Router ·
Recharts (from feat/reports) · oxlint.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173 (platform) and http://royal.localhost:5173 (institute)
npm run lint       # oxlint
npm run build      # type-check (tsc -b) + production build into dist/
npm run preview    # serve dist/ locally
npx shadcn@latest add <component>   # add a shadcn/ui component into src/components/ui
```

The backend must be running on :8080. Vite proxies `/api` to it and keeps the Host header.

## Folder structure

```
src/
├── main.tsx, App.tsx      providers (QueryClient, Router)
├── routes/                router.tsx, RequireAuth.tsx, RequireRole.tsx
├── lib/                   api.ts, queryClient.ts, tenant.ts, utils.ts (cn)
├── components/ui/         shadcn/ui (generated; edit only when needed)
├── components/layout/     AppShell, Sidebar, Topbar
├── features/<name>/       api.ts (query/mutation hooks), XxxPage.tsx, components/
└── types/                 shared API types
```

## Routing and auth

- `routes/router.tsx` has two route sets: **platform** (`class.asell.me`: landing + sign-up) and
  **institute** (`<slug>.class.asell.me`), chosen by `getTenantSlug()`.
- Institute pages are nested: `InstituteGate` (404 page if no such institute) -> `/login` or
  `RequireAuth` (redirects to /login) -> `AppShell` (top bar + menu) -> page.
  New logged-in pages go inside `AppShell`'s children; wrap role-only pages in `RequireRole`.
- Menu items live in `components/layout/nav.ts` with the roles that see them.
- Current user: `useMe()` (null when logged out) or, inside `RequireAuth`, `useCurrentUser()`.
- Any 401 from any query sets `['me']` to null (see `lib/queryClient.ts`), which logs the user out.

## Conventions

- **"Class" in the UI, `course` in code**: `features/courses`, `useCourses()`, `/api/courses`,
  `Course` type, but every label, heading and message says "Class".
- **All HTTP goes through `lib/api.ts`** (`apiGet/apiPost/apiPut/apiDelete`) with relative
  `/api/...` URLs. It adds the CSRF header for non-GET requests and throws `ApiError`
  (`status`, `message`, `fieldErrors`). Never call `fetch` in components, never hard-code a host;
  build links to other sites with `institutePageUrl()` / `platformPageUrl()` from `lib/tenant.ts`. The cookie is httpOnly: the frontend never reads or stores
  the token, and nothing auth-related goes in localStorage.
- **Server data lives in TanStack Query**, never copied into useState. One hook per endpoint in the
  feature's `api.ts`; query keys start with the feature name (`['courses', id]`). Mutations
  invalidate the affected keys.
- Tenant: `getTenantSlug()` from `lib/tenant.ts`; `null` means the platform site.
- Role checks in the UI are for convenience only; the backend enforces them.
- Imports use the `@/` alias. Components are function components, named exports, PascalCase files.
- Styling: Tailwind classes + shadcn components. No other CSS frameworks.
- Forms: controlled inputs with `components/FormField` (label + input + error/hint). Show
  `error.fieldErrors[field]` under each field and `error.message` in an `Alert`. No form library.
- API response types live in `types/api.ts` and mirror the Java DTO records (note the file name
  in a comment).
- Mobile-friendly: parent and student pages must work on a phone.
- `VITE_*` env vars are public (baked into the build). Never put secrets in them.

## Deployment

Push to `main` -> `.github/workflows/ci-cd.yml`: lint + build (with `VITE_BASE_DOMAIN=class.asell.me`)
-> `rsync --delete dist/` to `/var/www/classlink` on the VPS, which nginx serves.
The deploy job only runs when the repo variable `DEPLOY_ENABLED` is `true`.
