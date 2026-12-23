# classlink-frontend

React web app for ClassLink. Shared rules: at the end of this file.
Design: `../classlink-backend/docs/architecture.md`.

## Stack

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn/ui · TanStack Query · React Router ·
Recharts (charts, from feat/papers-marks) · oxlint.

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
├── lib/                   api.ts, queryClient.ts, tenant.ts, format.ts, utils.ts (cn), theme.ts, toast.ts
├── components/ui/         shadcn/ui (generated; edit only when needed)
├── components/layout/     AppShell (top bar, sidebar, phone sheet, user menu), nav.ts (groups and
│                          items per role), ThemeControls (sun/moon button)
├── components/            FormField, PasswordField, SelectField, FormError, PageHeader, PageLoader
│                          (+ SectionLoader), Spinner, Pager, StatCard, EmptyState, TableBox, Logo,
│                          BrandBackdrop, Toaster, InstituteTile
├── features/<name>/       api.ts (query/mutation hooks), XxxPage.tsx, components/
└── types/                 shared API types
```

## Routing and auth

- `routes/router.tsx` has two route sets: **platform** (`classlink.asell.me`: landing + sign-up) and
  **institute** (`<slug>.classlink.asell.me`), chosen by `getTenantSlug()`.
- Institute pages are nested: `InstituteGate` (404 page if no such institute) -> `/login` or
  `RequireAuth` (redirects to /login) -> `AppShell` (top bar + menu) -> page.
  New logged-in pages go inside `AppShell`'s children; wrap role-only pages in `RequireRole`.
- Menu items live in `components/layout/nav.ts` with the roles that see them.
- Current user: `useMe()` (null when logged out) or, inside `RequireAuth`, `useCurrentUser()`.
- Any 401 from any query sets `['me']` to null (see `lib/queryClient.ts`), which logs the user out.

## Conventions

- **"Class" in the UI, `course` in code**: `features/courses`, `useCourses()`, `/api/courses`,
  `Course` type, but every label, heading and message says "Class".
- **All HTTP goes through `lib/api.ts`** (`apiGet/apiPost/apiPut/apiDelete`, `apiUpload` for
  files) with relative `/api/...` URLs. It adds the CSRF header for non-GET requests and throws `ApiError`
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
- Forms: controlled inputs with `components/FormField` (label + input + error/hint) and
  `components/SelectField` (drop-downs: shadcn `NativeSelect`, the browser's own select).
  Show `fieldErrorsOf(mutation.error)[field]` (from `lib/api.ts`) under each field and
  `<FormError error={mutation.error} />` above the buttons. Field error keys follow the request
  JSON, so nested fields look like `student.fullName` or `parent.newParent.email`.
  Small add/edit forms go in a shadcn `Dialog`; bigger ones get their own page. No form library.
- Keep helper functions out of component files (oxlint `only-export-components`): put them in a
  `.ts` file next to the component, e.g. `features/students/components/parentForm.ts`.
- API response types live in `types/api.ts` and mirror the Java DTO records (note the file name
  in a comment).
- Mobile-friendly: parent and student pages must work on a phone. In tables, hide less
  important columns on small screens (`hidden md:table-cell`).
- Printing: add `print:hidden` to anything that should not print (the AppShell already hides
  its top bar and menu); see `StudentCardPage`. For an 80 mm thermal slip: a `w-[80mm]` box and
  `<style>{'@page { margin: 0 }'}</style>` rendered **inside that page only**, so other pages keep
  normal margins; see `ReceiptPage`. The paper size is set in the printer's settings.
- Links that look like buttons: `className={cn(buttonVariants({ variant: 'outline' }))}`. Without
  `cn()` the outline border is missing.
- Months are `"YYYY-MM"` strings: `currentMonth()`, `addMonths()`, `formatMonth()` in `lib/format.ts`.
- Dates are `"YYYY-MM-DD"` strings: `today()` (Sri Lankan date), `addDays()`, `formatDay()`.
- Scanner boxes (`DoorPage`, `CollectFeesPage`): a USB scanner types the code and presses Enter, so use
  a `<form>` with one auto-focused input. For fast scanning, empty the box before the request and use
  `mutateAsync`: callbacks given to `mutate` only run for the last of several quick scans.
- Paged tables: `<Pager data={page} onChange={setPage} />`.
- New audit actions need a label in `features/audit/describe.ts`.
- New notification types need a page in `features/notifications/links.ts`.
- Downloads (materials) are plain `<a href="/api/...">` links: same origin, so the login cookie goes
  with them and the backend checks who may download.
- Charts: Recharts, one axis, colors from `index.css` (`--series-1`, the text colour, for the main line; gray dashed for
  context such as a class average); always with a table or list of the same numbers next to it.
  One series per chart (no palette of class colors); per-class figures go in the table. Tooltips use
  `features/reports/components/ChartTooltip`.
- AI text (`features/ai`): show it with `AiBadge` until a teacher approves it, edit drafts with
  `DraftEditor`, and disable AI buttons when `aiOffReason(useAiStatus().data)` gives a reason (no key, or
  today's limit reached; `AiStatusNote` explains why). Show AI request errors with `AiError` (a calm note for
  503/429/502/504, a red error otherwise). Pre-written demo texts (`demoExample`) get `DemoExampleBadge`. Nothing AI-written is saved anywhere else without a human action (e.g. "Use" fills the
  feedback box; the teacher still presses Save marks). Students and parents only see approved text
  from their normal API responses.
- Demo institutes (`institute.demo`, from `useInstitute()` or `useCurrentUser().institute`): the login
  page shows the `demoLogins` as buttons; the password page is disabled (the backend refuses anyway).
  The demo logins and password come from the backend, never hard-coded in the frontend.
- `VITE_*` env vars are public (baked into the build). Never put secrets in them.

## Look and theme (from feat/ui-polish)

- **Black and white; colour only for status.** Use theme tokens (`bg-card`, `text-muted-foreground`,
  `bg-primary`, ...), never Tailwind colours like `text-red-600`. Status: `text-status-good|warn|bad`,
  `bg-status-*-soft`, or `<Badge variant="good|warn|bad">`. `destructive` is for errors only (form
  errors, failed requests). The one exception is `DoorPage`'s fixed green/amber/red `TONES`.
- **Dark mode** works through the tokens: `lib/theme.ts` (`useTheme`, `setTheme`) puts `class="dark"` on
  `<html>`; the same rule is copied in the script in `index.html` (keep both in step). Print is always
  light (the `.dark` tokens are inside `@media screen`). Print pages give their own box `bg-white text-black`.
- **Dot grid:** `bg-dot-grid` (login, sign-up) and `bg-dot-grid bg-dot-grid-faint` (AppShell's `<main>`).
  Anything with content on a page sits on a solid surface: a `Card`, `StatCard`, `TableBox` (a table
  straight on a page), `EmptyState` or `bg-card`. Only `PageHeader` and section `h2` headings sit on the
  dots. Inputs, selects and outline buttons are already solid.
- **Page rhythm:** page root `space-y-6`; grids `gap-4`; `PageHeader` for every page title.
- **Loading:** a page that waits for its data returns `<PageLoader />` (page-shaped skeleton); a part of
  a page uses `<SectionLoader />`; a table on a page `<TableLoader />`, a list of cards `<CardsLoader />`, the
  owner's reports `<DashboardLoader />` (all in `components/PageLoader.tsx`). Skeletons shimmer
  (`animate-shimmer`), and are plain grey with reduced motion.
- **Splash:** the animated dots-C in `index.html` (`#splash`, plain HTML and CSS, light or dark like the app)
  shows until the JS has loaded. `SplashGate` (`App.tsx`) hides it with `hideSplash()` (`lib/splash.ts`) once the
  first page can show: on an institute site, when `instituteQuery` and `meQuery` (`features/auth/api.ts`) are
  done, so a logged-in user never sees the login page flash. No artificial delay.
- **Link preview card:** static Open Graph / Twitter tags in `index.html` (crawlers don't run JS; every
  subdomain shares them) point to `https://classlink.asell.me/og-image.png`. Edit `design/og-image.svg`, then
  run `node scripts/render-og-image.mjs` (1200×630, must stay under 300 KB; keep what matters in the middle
  630×630 square). `nginx.conf` serves it as a real file (never `index.html`), cached for a day.
- **Empty lists:** `<EmptyState icon={...}>No ... yet.</EmptyState>` on a page, `compact` inside a card.
- **Saved:** `toast.success('Marks saved')` from `lib/toast.ts` in the mutation's `onSuccess`. Errors stay
  next to their form (`FormError`), never in a toast.
- **Sidebar:** new pages go in a group in `nav.ts` (`null` title, Teaching, Money, Admin).
- **Institute tile:** `<InstituteTile name={...} />` (`size="sm"` in the top bar): the first letter or digit of
  the name in the Matemasie font (self-hosted, `@fontsource/matemasie`, class `font-tile`; used nowhere
  else), or the ClassLink mark if the name has neither. Black tile, white in dark mode.
- **Logo:** `<Logo />` (wordmark) or `<Logo variant="mark" />`; size it with a text size. It uses
  `currentColor`. Icon files are in `public/brand/`.

## Deployment

Push to `main` -> `.github/workflows/ci-cd.yml`: lint + build (with `VITE_BASE_DOMAIN=classlink.asell.me`).
Only when the repo variable `DEPLOY_ENABLED` is `true`: `dist/version.txt` (the commit) and the image
`ghcr.io/ratchet3064/classlink-frontend` (`Dockerfile`: nginx with `nginx.conf` serving `dist/`) as
`:<commit>` and `:prod` (also "Run workflow" on any branch). The server picks up `:prod` within a minute and checks it (backend repo:
`infra/server/deploy.sh`); the workflow's `live` job waits until `/version.txt` shows the new commit.

## Shared rules (both repos)

> This section is identical in `classlink-frontend/CLAUDE.md` and `classlink-backend/CLAUDE.md`.
> When you change it in one repo, make the same change in the other.

ClassLink is a multi-tenant management system for Sri Lankan tuition institutes.
Docs live in the backend repo: requirements `classlink-backend/docs/spec.md`, design
`classlink-backend/docs/architecture.md`, original brief `classlink-backend/docs/ClassLink.pdf`
(local only, git-ignored). Read them before starting a milestone.

### Layout

```
demo-class-link/                  plain folder, NOT a git repo
├── classlink-frontend/           git repo: React + Vite + TS
├── classlink-backend/            git repo: Spring Boot 3 + Java 17
│   ├── docs/                     spec.md, architecture.md (+ ClassLink.pdf, not in git)
│   └── infra/                    docker-compose.prod.yml, nginx/ (edge), server/ (deploy scripts);
│                                 docker-compose.yml = local MySQL
└── demo-class-link.code-workspace
```

### Stack (fixed: do not change without asking)

- Backend: Spring Boot 3.5, **Java 17**, Maven wrapper, Spring Security (JWT in httpOnly cookie,
  BCrypt), Spring Data JPA (Hibernate 6), Flyway, MySQL 8.
- Frontend: React + Vite + TypeScript, Tailwind, shadcn/ui, TanStack Query, React Router, Recharts.
- Hosting: one AWS EC2 t3.small (2 GB RAM). Everything in Docker Compose (nginx, frontend, backend, MySQL),
  images on GHCR. The server pulls releases itself; GitHub Actions never logs in to it.

### Domain and URLs

- Platform site (landing + institute sign-up): `https://classlink.asell.me`
- Institute: `https://<slug>.classlink.asell.me`, e.g. `royal.classlink.asell.me`
- Dev: platform `http://localhost:5173`, institute `http://royal.localhost:5173`
- The API is always same-origin under `/api`. No CORS.

### Naming

- A tuition class is **"Class" in the UI and all user-facing text**, but **`course` in code and DB**
  (`class` is a Java keyword): entity `Course`, tables `course`, `course_schedule`,
  `course_session`, `enrollment.course_id`, `CourseController`, `/api/courses`,
  frontend `features/courses`.
- Spelling: `enrollment` (two l's) everywhere in code and DB.
- Java package root: `me.asell.classlink`, one sub-package per feature
  (`me.asell.classlink.course`, `.fee`, `.attendance`, `.tenant`, ...).
- DB: snake_case tables and columns, singular table names. API: `/api/<plural-kebab-case>`.
  JSON: camelCase.

### Non-negotiable rules

1. **Tenant isolation.** Every tenant table has `institute_id`; every tenant entity extends
   `TenantScopedEntity` (Hibernate `@TenantId`). Never write native SQL against tenant tables.
   The JWT's `instituteId` must match the subdomain's institute, otherwise 403.
   Any change near tenancy must keep `TenantIsolationTest` green and add cases if needed.
2. **Roles** OWNER, STAFF, TEACHER, STUDENT, PARENT. Every controller method has a
   `@PreAuthorize`. Ownership checks (teacher's own classes, parent's own children) live in services.
3. **Audit.** Sensitive changes (fee waived, marks edited, session cancelled/moved, attendance
   changed after closing, user role or active flag changed) go through `AuditService` (who, when, old, new, reason).
4. **AI.** Only in the places listed in `spec.md` section 5. AI never writes to business
   tables; it only creates `ai_draft` rows. Nothing AI-generated is shown to a student or parent
   unless a teacher approved it. Send the AI the minimum data needed.
5. **Secrets.** Never commit secrets. Use `.env` (git-ignored); keep `.env.example` up to date
   with every variable (dummy values only).
6. **Keep it simple.** The owner must understand and explain every line. Prefer conventional,
   boring code over clever abstractions. No new libraries without a reason stated in the PR/commit.

### Git workflow

- Each repo has `main`. One branch per milestone: `feat/<name>`.
- A feature that touches both repos uses the **same branch name in both**.
- Small, clear commits (`feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`, `test: ...`).
- Merge to `main` only after the milestone is reviewed and approved. Pushing `main` deploys.
- At the end of each milestone, write a short summary of how it works (for the owner to explain).

### Milestones

`feat/setup` -> `feat/auth-tenancy` -> `feat/classes-students` -> `feat/fees` ->
`feat/attendance` -> `feat/notifications` -> `feat/papers-marks` -> `feat/reports` ->
`feat/ai` -> `feat/demo-data` -> `feat/ui-polish` -> `feat/deploy`. All touch both repos
(`feat/ui-polish` only the backend's docs). Details in `spec.md` section 9.
