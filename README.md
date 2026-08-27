# CanteraPro — Soccer Talent Platform

Connects soccer players with agents and teams across Latin America. Players
build a digital CV; agents and teams search, shortlist, take private notes,
save searches, and message players. See [`docs/brief.md`](docs/brief.md) for
the full product brief and [`docs/TODO.md`](docs/TODO.md) for the phased
build plan. Design and coding conventions live in [`CLAUDE.md`](CLAUDE.md).

**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS v4 · Prisma +
PostgreSQL · Auth.js (NextAuth v5, credentials) · Zod

## Cómo ejecutar el proyecto (Phase 0)

### 1. Requisitos

- Node.js 20+
- PostgreSQL 14+ (local install, Docker, or a hosted instance)

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar la base de datos

Copy the example env file and point `DATABASE_URL` at your Postgres instance:

```bash
cp .env.example .env
```

If you don't already have a local Postgres running, the quickest option is
Docker:

```bash
docker run --name canterapro-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=soccer_talent -p 5432:5432 -d postgres:16
```

That matches the default `.env.example` connection string
(`postgresql://postgres:postgres@localhost:5432/soccer_talent?schema=public`).
Also set `AUTH_SECRET` in `.env` (generate one with `openssl rand -base64 32`).

`.env.example` also has a `DATABASE_URL_UNPOOLED` variable. For local
Postgres just leave it equal to `DATABASE_URL` — it only matters when
deploying against a pooled connection like Neon's (see below).

### 4. Crear las tablas (migración)

```bash
npm run db:migrate
```

This applies `prisma/migrations` and generates the Prisma Client.

### 5. Cargar datos de demostración

```bash
npm run db:seed
```

Creates an admin, two agents, and four players with full CVs (stats,
achievements, videos, team history), a shortlist, private notes, a saved
search, a messaging conversation with an attachment, and notifications.

Demo accounts (password for all: `Demo1234!`):

| Rol      | Correo                                |
| -------- | -------------------------------------- |
| Admin    | `admin@canterapro.demo`                |
| Agente   | `agente@canterapro.demo`               |
| Agente   | `scout@canterapro.demo`                |
| Jugador  | `santiago.medina@canterapro.demo`      |
| Jugador  | `valentina.rojas@canterapro.demo`      |
| Jugador  | `mateo.pereira@canterapro.demo`        |
| Jugador  | `isabella.torres@canterapro.demo`      |

### 6. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Try:

- `/` — landing page
- `/jugadores` — approved player profiles (seeded data)
- `/iniciar-sesion` — log in with any demo account above
- `/registrarse` — create a new account and pick "Jugador" or "Agente / Equipo"
- `/panel` — protected dashboard (role-aware: player / agent / admin views)

### Other useful commands

```bash
npm run lint        # ESLint
npx tsc --noEmit    # Type-check
npm run build        # Production build
npm run db:studio    # Prisma Studio (visual DB browser)
```

## Desplegar en Vercel con Neon (guía para no desarrolladores)

This walks through a first deploy to [Vercel](https://vercel.com) with a
[Neon](https://neon.tech) Postgres database, with no local setup required.

### 1. Crear la base de datos Neon desde Vercel

1. Create (or open) your project on [vercel.com](https://vercel.com) and
   import this GitHub repository ("Add New… → Project → Import").
2. Before the first deploy (or any time after, from the project's
   **Storage** tab), click **Create Database → Marketplace Database
   Providers → Neon**, and follow the prompts to create a free Neon
   Postgres database.
3. Connecting it through this integration automatically adds the database
   connection variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, etc.) to
   your Vercel project's Environment Variables — you don't need to copy
   any connection string by hand.

### 2. Configurar las variables de entorno restantes

In the Vercel project → **Settings → Environment Variables**, add:

| Variable      | Value                                                                 |
| ------------- | ---------------------------------------------------------------------- |
| `AUTH_SECRET` | A random secret. Generate one at [1password.com/password-generator](https://1password.com/password-generator/) (64 characters) or by running `openssl rand -base64 32` if you have a terminal. |
| `SEED_SECRET` | Optional — only needed if you want to load the demo data (step 4 below). Any password you make up. |

`DATABASE_URL` and `DATABASE_URL_UNPOOLED` should already be there from
step 1.

### 3. Deploy

Click **Deploy** (or push to your main branch if the project is already
linked). Vercel will run `npm install` and `npm run build`, which now:

1. Generates the Prisma Client (`prisma generate`) — this fixes the
   `PrismaClientInitializationError` build error some projects hit on
   Vercel, which happens when the client isn't (re)generated at build
   time.
2. Creates all the database tables in Neon by applying the migrations in
   `prisma/migrations` (`prisma migrate deploy`) — no manual migration
   step needed.
3. Builds the Next.js app (`next build`).

If the build succeeds, your site is live with an empty (but fully
migrated) database.

### 4. Cargar datos de demostración en producción (opcional)

The app is usable without demo data — real users can register from
`/registrarse`. But if you want the same admin/agent/player demo accounts
described in step 5 above, populate them once by calling a protected
endpoint that only exists when `SEED_SECRET` is set:

```bash
curl -X POST "https://TU-PROYECTO.vercel.app/api/admin/seed-demo-data?secret=TU_SEED_SECRET"
```

Replace `TU-PROYECTO.vercel.app` with your Vercel domain and
`TU_SEED_SECRET` with the value you set in step 2. Run this from any
terminal (macOS/Linux Terminal, Windows PowerShell, or Vercel's own
"Web Shell" if you don't have one).

This is **safe to run more than once** — it checks whether the demo data
already exists and, if so, does nothing (no duplicate accounts,
shortlists, or messages). Without the correct `secret`, the endpoint
returns an error and does nothing; without `SEED_SECRET` set at all, it
doesn't exist (404).

### Troubleshooting

- **"PrismaClientInitializationError" / "Failed to collect configuration
  for /_not-found"** — this was caused by the Prisma Client not being
  regenerated during Vercel's build. Fixed by the `postinstall` and
  `build` scripts in `package.json` (see step 3). If you forked this repo
  before that fix, pull the latest `main`/deployment branch.
- **Build fails on `prisma migrate deploy`** — double check
  `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are set in Vercel's
  environment variables for the environment you're deploying to
  (Production/Preview).

## Learn More

This is a [Next.js](https://nextjs.org) project. See the
[Next.js documentation](https://nextjs.org/docs) for framework details.
