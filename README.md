# Next.js admin starter

App Router project with email/password authentication, role-based admin
console, audit logging, and system settings. It runs on MySQL/MariaDB through
Prisma, and the project is managed with pnpm.

## Quick start

```bash
pnpm install
docker compose up -d db   # optional local MySQL/MariaDB
pnpm run setup            # prisma generate + migrate deploy + seed
pnpm run dev
```

Open http://localhost:3000 and sign in with the seed account:

- Email: `admin@example.com`
- Password: `ChangeMe123!`

Change both in `.env` before a real deploy. The seed is idempotent and never
overwrites an existing account.

## Scripts

| Script | Purpose |
|---|---|
| `pnpm run dev` | Start Next.js in development |
| `pnpm run build` | Generate Prisma, apply migrations, seed, then build |
| `pnpm run start` | Start the production server (`PORT`/`HOSTNAME` supported) |
| `pnpm run setup` | Prepare the database without building |
| `pnpm run lint` | ESLint (Next.js config) |
| `pnpm run typecheck` | TypeScript without emitting |
| `pnpm test` | Vitest unit tests for pure helpers |
| `pnpm run db:migrate` | Create a development migration |
| `pnpm run db:studio` | Open Prisma Studio |

## What is included

- **Auth** — Auth.js (NextAuth) Credentials provider, bcrypt hashes, JWT
  sessions, login/register pages, and a banned-account page.
- **Authorization** — `middleware.ts` redirects on cookie presence only; every
  protected layout calls `requireUser()`/`requireAdmin()`, which re-reads the
  user from the database so bans and role changes apply immediately.
- **Admin console** — dashboard counters, user search/pagination, role changes,
  ban/unban, delete, audit log with filters, and system settings.
- **Guards** — an admin cannot delete or demote themselves, the last admin
  cannot be deleted or demoted, and nobody can ban their own account.
- **Audit log** — login success/failure, logout, registration, profile/password
  changes, role/ban/delete actions, and settings updates.
- **Settings** — site name, support email, and whether public registration is
  enabled; the login/register screens read these from the database.
- **UI** — Tailwind CSS v4 with shadcn-style components (Button, Input, Card,
  Table, Badge, Alert), a dark-mode toggle, and responsive admin navigation.

## Layout

```
app/
  (auth)/login,register        public auth pages
  (user)/account               profile and password
  admin/                       dashboard, users, audit logs, settings
  api/auth/[...nextauth]       Auth.js handlers
actions/                       server actions (auth, account, admin, settings)
components/                    UI and feature components
lib/                           auth, guards, prisma, permissions, settings
prisma/                        schema, migrations, seed
tests/                         Vitest unit tests
```

## Environment

```dotenv
DATABASE_URL="mysql://app:app@127.0.0.1:3306/app"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_TRUST_HOST=true
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="a-strong-password"
ADMIN_NAME="Site Admin"
```

`AUTH_TRUST_HOST=true` is required behind a reverse proxy or preview host so
Auth.js builds redirect URLs from the forwarded host.

## Run inside Project Builder

The preview runs `pnpm install --ignore-scripts` (or `pnpm install` when the
platform installs on its own), `pnpm run build`, then `pnpm start` with `PORT`
and `HOSTNAME` already set. The build script generates the Prisma client
before `next build`, which is why it works even though install scripts are
skipped. The database is MySQL/MariaDB; `digbly.json` declares
`"engine": "mariadb"`, so the platform provisions it and injects
`DATABASE_URL` on the first preview start.

## Switching from SQLite

The Prisma datasource was switched from `sqlite` to `mysql`, and the old
SQLite migration was replaced by a fresh MySQL migration in
`prisma/migrations/20261223000000_init`. The `User`, `AuditLog`, and
`SystemSetting` models keep the same shape, with `AuditLog.metadata` typed as
`TEXT` for MySQL and case-insensitive `contains` filters on the admin search
pages.

1. Set `DATABASE_URL="mysql://app:app@127.0.0.1:3306/app"`.
2. Start the optional database: `docker compose up -d db`.
3. Run `pnpm run setup` (or `pnpm exec prisma migrate deploy` then
   `pnpm exec prisma db seed`).

Project Builder can also provide a per-project MariaDB/MySQL database from its
Database tab; the platform injects `DATABASE_URL` and the app reads it from the
environment.

## Project Builder configuration

`digbly.json` is this project's preview config (the platform's
`vercel.json`). It ships with `"database": {"engine": "mariadb"}`, so the
preview asks the platform to create and inject the MySQL/MariaDB database on
the first preview start. Other keys can force the runtime, pick a loopback port,
replace the build/start commands and add non-secret environment values. The platform repository's
`docs/project-config.md` documents the full schema. The file's `$schema` points
at `https://digbly.com/schema/digbly.json`, so editors validate and complete it
while you edit.

## Security notes

- Replace `AUTH_SECRET` and the seed password before production.
- Login attempts are not rate-limited inside the app; put the deployment behind
  a reverse proxy or add a limiter at the edge.
- The template ships with development defaults in `.env` so the preview can
  start without manual setup. Never reuse them in production.
