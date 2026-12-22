# Next.js admin starter

App Router project with email/password authentication, role-based admin
console, audit logging, and system settings. It runs with SQLite out of the
box, so a fresh workspace can start the preview without provisioning a
database.

## Quick start

```bash
npm install
npm run setup   # prisma generate + migrate deploy + seed
npm run dev
```

Open http://localhost:3000 and sign in with the seed account:

- Email: `admin@example.com`
- Password: `ChangeMe123!`

Change both in `.env` before a real deploy. The seed is idempotent and never
overwrites an existing account.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start Next.js in development |
| `npm run build` | Generate Prisma, apply migrations, seed, then build |
| `npm run start` | Start the production server (`PORT`/`HOSTNAME` supported) |
| `npm run setup` | Prepare the database without building |
| `npm run lint` | ESLint (Next.js config) |
| `npm run typecheck` | TypeScript without emitting |
| `npm test` | Vitest unit tests for pure helpers |
| `npm run db:migrate` | Create a development migration |
| `npm run db:studio` | Open Prisma Studio |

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
DATABASE_URL="file:./dev.db"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_TRUST_HOST=true
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="a-strong-password"
ADMIN_NAME="Site Admin"
```

`AUTH_TRUST_HOST=true` is required behind a reverse proxy or preview host so
Auth.js builds redirect URLs from the forwarded host.

## Run inside Project Builder

The preview runs `npm ci --ignore-scripts`, `npm run build`, then `npm start`
with `PORT` and `HOSTNAME` already set. The build script generates the Prisma
client before `next build`, which is why it works even though install scripts
are skipped. SQLite lives at `prisma/dev.db` and is git-ignored.

## Switching to PostgreSQL

1. Change `provider` to `"postgresql"` in `prisma/schema.prisma`.
2. Set `DATABASE_URL="postgresql://app:app@127.0.0.1:5432/app?schema=public"`.
3. Start the optional database: `docker compose up -d db`.
4. Remove the SQLite migration folder and create a fresh Postgres migration:
   `npm run db:migrate -- --name init`.
5. Run `npm run setup`.

Project Builder can also provide a per-project Postgres database from its
Database tab; copy the generated `DATABASE_URL` into `.env`.

## Project Builder configuration

`digbly.json` is this project's preview config (the platform's
`vercel.json`). It ships with `"database": {"engine": "sqlite"}`, so the preview
leaves Prisma alone; declare `"engine": "postgres"` (or `"mariadb"`) there to
have the platform create and inject the database on the first preview start.
Other keys can force the runtime, pick a loopback port, replace the build/start
commands and add non-secret environment values. The platform repository's
`docs/project-config.md` documents the full schema. The file's `$schema` points
at `https://digbly.com/schema/digbly.json`, so editors validate and complete it
while you edit.

## Security notes

- Replace `AUTH_SECRET` and the seed password before production.
- Login attempts are not rate-limited inside the app; put the deployment behind
  a reverse proxy or add a limiter at the edge.
- The template ships with development defaults in `.env` so the preview can
  start without manual setup. Never reuse them in production.
