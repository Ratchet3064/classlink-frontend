# classlink-frontend

Web app for **ClassLink**, a multi-tenant management system for Sri Lankan tuition institutes.
Owners, office staff, teachers, students and parents all use the same app; what they see depends
on their role and on the institute subdomain they visit (`royal.classlink.asell.me`).

- Backend: [classlink-backend](https://github.com/Ratchet3064/classlink-backend)
- Live: https://classlink.asell.me

## Documentation

Project documentation for both repos lives in the backend repo's
[`docs/`](https://github.com/Ratchet3064/classlink-backend/tree/main/docs) folder
(locally: `../classlink-backend/docs/`):

- [`spec.md`](https://github.com/Ratchet3064/classlink-backend/blob/main/docs/spec.md):
  requirements, AI features and their guardrails, milestones.
- [`architecture.md`](https://github.com/Ratchet3064/classlink-backend/blob/main/docs/architecture.md):
  design: multi-tenancy, security, data model, API, deployment.

## Tech

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui · TanStack Query · React Router ·
qrcode.react (QR code on the student card) · Recharts (progress chart)

## Run locally

Requirements: Node 24, and the backend running on port 8080 (see classlink-backend README).

```bash
npm install
npm run dev
```

0. Quickest: start the backend with `APP_DEMO_DATA=true` and open http://vertex.localhost:5173: the
   login page has a button for each role (see the backend README, "Demo institutes").
1. Open the platform site http://localhost:5173 and register an institute (e.g. slug `royal`).
2. Open http://royal.localhost:5173 (browsers send `*.localhost` to your own machine) and log in.
3. As the owner add staff and teachers (Staff), halls, and classes; staff register students
   (Students) and print their cards. Students log in with their student code, parents with email.
4. Staff take payments under Collect fees (scan the student card or type the code) and print the
   receipt; Fees shows who has and hasn't paid.
5. Sessions shows each day's classes. The Door screen marks attendance by scanning cards; closing the
   session marks the rest absent. Sessions can be moved or cancelled, which students and parents see
   on their Timetable.
6. Students and parents get notifications (bell in the top bar): absences, cancelled and moved
   classes, overdue fees, released results.
7. On a class's page the teacher (or owner) adds papers and types marks into the grid (blank =
   absent), then presses Release results. Students and parents see them under My results; a
   student's progress chart is linked from the grid. Materials (PDF, JPEG, PNG) are uploaded on the
   same page and appear under Materials. The owner's Settings decide whether students see their rank.
8. The owner's Dashboard shows the reports: cash received this month, unpaid fees, attendance and
   results, with charts for income, weekly attendance and results by class.
9. http://localhost:5173/status shows whether the API and the database are up.

## One app, two kinds of site

The hostname decides which pages exist (`src/routes/router.tsx`):

| Host | Pages |
|---|---|
| `classlink.asell.me` (dev: `localhost`) | landing page + "register your institute" |
| `royal.classlink.asell.me` (dev: `royal.localhost`) | login, then the institute app (pages below) |

| Page | Who |
|---|---|
| `/students`, `/students/new`, `/students/:id`, `/students/:id/card` | owner, office staff |
| `/classes`, `/classes/:id` | owner, office staff, teachers (only their own classes) |
| `/classes/new`, `/classes/:id/edit`, `/halls` | owner, office staff |
| `/fees`, `/fees/collect`, `/receipts/:id` | owner, office staff |
| `/my-fees` | students, parents |
| `/sessions`, `/sessions/:id`, `/sessions/:id/door` | owner, office staff, teachers (only their own classes) |
| `/papers/:id`, `/classes/:id/students/:studentId/results` | owner, office staff (read-only), teachers (only their own classes) |
| `/my-attendance`, `/notifications`, `/my-results`, `/my-materials` | students, parents |
| `/timetable` | teachers, students, parents |
| `/staff`, `/audit-log`, `/settings` | owner |

Inside an institute: unknown institute -> "Institute not found"; not logged in -> `/login`;
logged in -> a layout with a menu that only shows items for the user's role.

## How it talks to the backend

The app always calls relative URLs like `/api/auth/me` through `src/lib/api.ts`.

- **Dev:** Vite's proxy forwards `/api` to `http://localhost:8080` and keeps the `Host` header,
  so the backend can tell which institute the request is for.
- **Production:** nginx serves the built files and forwards `/api` to Spring Boot on the same host.

Same origin in both cases, so there is no CORS, and the login cookie is sent automatically.

- **Login** is an httpOnly cookie set by the backend. JavaScript never sees or stores the token.
- **CSRF:** for POST/PUT/DELETE, `api.ts` copies the `XSRF-TOKEN` cookie into the `X-XSRF-TOKEN`
  header (fetching the cookie from `/api/auth/csrf` first if needed).
- **Server data** is cached with TanStack Query. The current user is the `['me']` query; any 401
  clears it, which sends the user back to the login page.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run lint` | oxlint |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `node scripts/render-og-image.mjs` | Re-make the link preview card `public/og-image.png` from `design/og-image.svg` (uses your Chrome) |

## Structure

```
index.html                   link preview tags + the splash (animated logo until the app has loaded)
design/og-image.svg          source of public/og-image.png (scripts/render-og-image.mjs)
src/
  App.tsx                    QueryClient + Router providers, SplashGate (hides the splash when ready)
  routes/                    router.tsx, InstituteGate, RequireAuth, RequireRole
  lib/api.ts                 fetch wrapper for /api (CSRF, errors, file upload)
  lib/tenant.ts              institute slug from the hostname, links between sites
  lib/queryClient.ts         TanStack Query setup (401 -> logged out)
  components/layout/         AppShell (top bar + menu), nav.ts (menu items per role)
  lib/format.ts              money (LKR), dates, months, timetable slots
  components/FormField.tsx   label + input + error (SelectField: the same for drop-downs)
  components/FormError.tsx   a failed request's message in a red box
  components/ui/             shadcn/ui components
  features/auth/             login (with one-click demo logins on demo institutes), change password, useMe()
  features/signup/           landing page + institute sign-up
  features/dashboard/        welcome + quick links per role (the owner also gets the reports)
  features/staff/            staff and teacher accounts, reset password
  features/courses/          halls, classes ("course" in code) and their timetable
  features/students/         student search, registration, student page, printable card
  features/fees/             paid/unpaid list, counter, 80 mm receipt, my fees
  features/sessions/         sessions per day, one session's list, move, cancel, next 2 weeks
  features/attendance/       door screen, my attendance, a student's attendance card
  features/notifications/    bell (unread count every 60 s), notifications page
  features/audit/            the owner's audit log page
  features/papers/           papers card on the class page, marks grid, release
  features/results/          progress chart (Recharts), results card, my results
  features/materials/        materials card with upload, my materials (downloads are plain links)
  features/settings/         the owner's settings (show rank)
  features/reports/          the owner's reports on the home page (tiles, income, unpaid, attendance, results)
  features/timetable/        weekly timetable for teachers, students and parents
  features/ai/               at-risk students, progress summaries, paper drafts (+ print), feedback
                             suggestions in the marks grid; buttons are disabled when AI is not set up
  types/api.ts               types of the backend's JSON
```

## Deployment

Live at https://classlink.asell.me. Pushing to `main` runs `.github/workflows/ci-cd.yml`: lint and build
with `VITE_BASE_DOMAIN=classlink.asell.me`. Only when the repository variable `DEPLOY_ENABLED` is
`true`, it also writes `dist/version.txt` (the commit) and pushes the image
`ghcr.io/ratchet3064/classlink-frontend` (`Dockerfile`: nginx with `nginx.conf` serving `dist/`) as
`:<commit>` and `:prod` (so does "Run workflow" on any branch, to try a branch on the server). The server picks up `:prod` within a minute, checks the site and rolls back by
itself if it isn't healthy; the workflow's `live` job waits until `/version.txt` shows the new commit.
No GitHub secrets are needed. Server setup and design: the backend repo's README ("Deployment") and
`docs/architecture.md` section 9.

To try the production image locally: `npm run build && docker build -t classlink-frontend .`
