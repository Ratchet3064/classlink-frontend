# classlink-frontend

Web app for **ClassLink**, a multi-tenant management system for Sri Lankan tuition institutes.
Owners, office staff, teachers, students and parents all use the same app; what they see depends
on their role and on the institute subdomain they visit (`royal.class.asell.me`).

- Backend: [classlink-backend](https://github.com/Ratchet3064/classlink-backend)
- Live: https://class.asell.me

## Tech

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui · TanStack Query · React Router

## Run locally

Requirements: Node 24, and the backend running on port 8080 (see classlink-backend README).

```bash
npm install
npm run dev
```

- Platform site: http://localhost:5173
- An institute: http://royal.localhost:5173 (browsers send `*.localhost` to your own machine)

The page shows whether the API and the database are up.

## How it talks to the backend

The app always calls relative URLs like `/api/health`.

- **Dev:** Vite's proxy forwards `/api` to `http://localhost:8080` and keeps the `Host` header,
  so the backend can tell which institute the request is for.
- **Production:** nginx serves the built files and forwards `/api` to Spring Boot on the same host.

Same origin in both cases, so there is no CORS, and the login cookie is sent automatically.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run lint` | oxlint |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Structure

```
src/
  App.tsx              QueryClient + Router providers
  routes/router.tsx    all routes
  lib/api.ts           fetch wrapper for /api
  lib/tenant.ts        institute slug from the hostname
  components/ui/       shadcn/ui components
  features/<name>/     one folder per feature (api hooks + pages)
```

## Deployment

Pushing to `main` runs `.github/workflows/ci-cd.yml`: lint, build with
`VITE_BASE_DOMAIN=class.asell.me`, then `rsync` the `dist/` folder to `/var/www/classlink` on the VPS.
GitHub secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`.
The upload only runs when the repository variable `DEPLOY_ENABLED` is `true`; until then the
deploy job is skipped, and lint + build still run on every push.
