# Tabby — v0.1 Walking Skeleton

Group expense tracker, web-first. Split bills and trips with friends.
Built on **Next.js + NestJS + Postgres** in a pnpm + Turborepo monorepo.

> **Status:** v0.1 walking skeleton — end-to-end sign-in → create group → add expense → see balance. Single split mode (equal). More modes, real-time sync, OCR, and AI land in v0.3 → v0.7. See `SplitSmart_TDD_v1.0.docx` in the parent folder for the full roadmap.

---

## Repo layout

```
tabby/
├── apps/
│   ├── api/          NestJS backend (Prisma + Postgres)
│   └── web/          Next.js 14 frontend (App Router + Tailwind)
├── packages/
│   └── types/        Shared Zod schemas (User, Group, Expense, Balance)
├── docker-compose.yml    Local Postgres
├── turbo.json
└── pnpm-workspace.yaml
```

---

## Prerequisites

- **Node 20+** and **pnpm 9+**
- **Docker** (for local Postgres)
- A **Supabase** project for auth — [create one free](https://supabase.com)

That's it. **You do not need an Apple Developer or Play Console account at this stage.**

---

## First-time setup (≈10 minutes)

### 1. Clone and install

```bash
cd tabby
pnpm install
```

### 2. Set up Supabase (free)

1. Go to https://supabase.com → New project (free tier).
2. In **Project Settings → API**, copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key
3. In **Authentication → Providers**, enable **Email**. The defaults are fine.

### 3. Configure env vars

Copy the example files and fill in your Supabase values:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/api/.env` and `apps/web/.env.local` to paste the Supabase URL, anon key, and service-role key.

### 4. Start Postgres and run migrations

```bash
pnpm db:up                    # spin up local Postgres in Docker
pnpm db:migrate               # run Prisma migrations
```

### 5. Start the apps

```bash
pnpm dev
```

This runs both the API (`http://localhost:4000`) and the web app (`http://localhost:3000`) in parallel.

### 6. Use it

1. Open http://localhost:3000
2. Click **Get started** → sign in with your email (Supabase emails the OTP)
3. Create a group → add an expense → see the balance update.

---

## Available scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Start API + web in parallel (turbo) |
| `pnpm build` | Production build of both apps |
| `pnpm typecheck` | Type-check every workspace |
| `pnpm lint` | Lint every workspace |
| `pnpm test` | Run tests (Jest in API) |
| `pnpm db:up` / `db:down` | Bring local Postgres up / down |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:studio` | Open Prisma Studio for the DB |

---

## Deployment

### Deploy the API to Fly.io (free tier)

```bash
cd apps/api
fly launch --copy-config --no-deploy   # accept defaults
fly secrets set DATABASE_URL=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... CORS_ORIGINS=https://YOUR-WEB-DOMAIN
fly deploy
```

Free tier covers the v0.1 walking skeleton.

### Deploy the web app to Vercel (free tier)

```bash
cd apps/web
vercel link
vercel env add NEXT_PUBLIC_API_URL
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel --prod
```

---

## API surface (v0.1)

All routes are prefixed with `/api`. Auth is `Authorization: Bearer <supabase JWT>`.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Liveness check (no auth) |
| `GET` | `/me` | Current user profile |
| `PATCH` | `/me` | Update profile |
| `GET` | `/groups` | List my groups |
| `POST` | `/groups` | Create a group |
| `GET` | `/groups/:id` | Get a group I'm a member of |
| `POST` | `/groups/:id/members` | Add a member (owner only) |
| `GET` | `/groups/:id/expenses` | List expenses |
| `POST` | `/groups/:id/expenses` | Create an expense |
| `GET` | `/groups/:id/balances` | Net balances + simplified debts |

---

## What's NOT in v0.1 yet (see TDD for full plan)

- Real-time sync (WebSocket) — v0.5
- Offline mode — v0.5
- Receipt OCR — v0.7
- Natural-language entry — v0.7
- Multi-currency conversion — v0.3 (currently all expenses must be in the group's default currency)
- Settle-up deep links — v0.5
- Subscription (Stripe) — v1.0
- Mobile app — v2.0

---

## What it costs

| Item | Cost today |
|---|---|
| Domain (optional for v0.1) | ~$12/year |
| Postgres (local Docker, or Supabase free tier) | $0 |
| Fly.io (API hosting) | $0 on free tier |
| Vercel (web hosting) | $0 on free tier |
| Supabase Auth | $0 (free up to 50k MAU) |
| **Total for first months** | **$0–$12** |

---

## License

UNLICENSED — internal scaffold, not yet open-sourced. Tabby is a working name; trademark search needed before public launch.
