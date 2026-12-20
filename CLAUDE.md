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

## Conventions

- **"Class" in the UI, `course` in code**: `features/courses`, `useCourses()`, `/api/courses`,
  `Course` type, but every label, heading and message says "Class".
- **All HTTP goes through `lib/api.ts`** with relative `/api/...` URLs. Never call `fetch` in
  components, never hard-code a host. The cookie is httpOnly: the frontend never reads or stores
  the token, and nothing auth-related goes in localStorage.
- **Server data lives in TanStack Query**, never copied into useState. One hook per endpoint in the
  feature's `api.ts`; query keys start with the feature name (`['courses', id]`). Mutations
  invalidate the affected keys.
- Tenant: `getTenantSlug()` from `lib/tenant.ts`; `null` means the platform site.
- Role checks in the UI are for convenience only; the backend enforces them.
- Imports use the `@/` alias. Components are function components, named exports, PascalCase files.
- Styling: Tailwind classes + shadcn components. No other CSS frameworks.
- Forms: controlled inputs + shadcn form components; show backend error messages.
- Mobile-friendly: parent and student pages must work on a phone.
- `VITE_*` env vars are public (baked into the build). Never put secrets in them.

## Deployment

Push to `main` -> `.github/workflows/ci-cd.yml`: lint + build (with `VITE_BASE_DOMAIN=class.asell.me`)
-> `rsync --delete dist/` to `/var/www/classlink` on the VPS, which nginx serves.
The deploy job only runs when the repo variable `DEPLOY_ENABLED` is `true`.
