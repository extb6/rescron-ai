# Rescron AI — Neon Edition

[![CI](https://github.com/extb6/rescron-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/extb6/rescron-ai/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/extb6/rescron-ai)

![Rescron AI landing page](docs/landing.png)


A complete rewrite of the original Rescron AI PHP/Laravel trading script as a modern **Next.js 15 (App Router) + TypeScript + Neon Postgres** application, redesigned with a neon interface and built to run on **GitHub** and deploy on **Vercel**.

> ⚠️ **Demo software.** Trading profits are simulated by the app's own logic. It is not connected to a real exchange or payment processor. Do not use it to solicit real funds.

---

## What changed from the PHP script

| Original (Laravel) | This build |
| --- | --- |
| PHP 8 + Laravel 10 + Blade + MySQL | Next.js 15 App Router + TypeScript + Tailwind CSS |
| MySQL (`database.sql` dump) | **Neon Postgres** (serverless, `pg` driver, auto-migrated on first request) |
| Laravel auth, sessions, CSRF | Signed HTTP-only JWT cookies (`jose`) + bcrypt password hashing |
| PHP cron for bot profits | `/api/cron/accrue` route + Vercel Cron (daily) |
| Blade admin & user views | Neon-themed responsive dashboard + admin panel |
| Manual server hosting | Vercel-ready (`vercel.json`, serverless-safe DB pooling, CI workflow) |

## Features

- **Neon landing page** — animated hero terminal, live market ticker, AI signal feed, live trade table, pricing portfolios, testimonials, FAQ.
- **Accounts** — register / login / logout, referral codes, profile editing, password change, optional KYC submission.
- **AI bots** — 3 seeded portfolios (Nova, Pulse, Apex) with configurable capital ranges and durations. Activating a bot debits your balance and opens a position.
- **Daily profit engine** — accrues once per 24h per position at a random rate between the bot's `daily_min` and `daily_max`, credits profit to balance, logs `bot_histories` + `transactions`, returns capital when the cycle ends. Runs on page load, on "Sync profits", and via Vercel Cron.
- **Wallet** — crypto deposits (USDT/BTC/ETH/USDC) with generated reference + address, withdrawal requests with 1% fee, internal P2P transfers, full transaction ledger.
- **Referrals** — unique link, invited list, 5% commission on a referral's first confirmed deposit.
- **Admin panel** (`/admin`) — approve/reject deposits and withdrawals, toggle bots, create new bots, view users and recent activity.

![Rescron AI dashboard](docs/dashboard.png)

## Tech stack

- [Next.js 15](https://nextjs.org) · React 19 · TypeScript
- [Tailwind CSS 3](https://tailwindcss.com) with a custom neon design system
- [Neon Postgres](https://neon.tech) via `pg` (works with any Postgres, including local)
- `jose` (JWT sessions) · `bcryptjs` · `lucide-react`
- GitHub Actions CI · Vercel Cron

---

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # then edit values
npm run dev                  # http://localhost:3000
```

You need a Postgres database. Either:

**Option A — Neon (recommended, same as production)**
1. Create a free project at <https://neon.tech>.
2. Copy the **pooled** connection string into `DATABASE_URL` (it ends with `-pooler...` and `?sslmode=require`).

**Option B — local Postgres**
```bash
createdb rescron
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/rescron
```

The schema is created automatically on first request (`src/lib/db.ts`), together with the seeded bots, admin user and demo account.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Trader | `demo@rescron.ai` | `Demo#2025` |
| Admin | `admin@rescron.ai` | `Rescron#2025` |

The demo user is seeded with sample positions and 30 days of profit history (set `SEED_DEMO=false` to disable). Admin credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon Postgres pooled connection string (or local Postgres URL) |
| `JWT_SECRET` | ✅ | Long random string used to sign session cookies (`openssl rand -base64 32`) |
| `ADMIN_EMAIL` | – | Seeded admin email (default `admin@rescron.ai`) |
| `ADMIN_PASSWORD` | – | Seeded admin password (default `Rescron#2025`) |
| `SEED_DEMO` | – | Set `false` to skip the demo trader account |
| `CRON_SECRET` | – | If set, Vercel Cron must send `Authorization: Bearer <CRON_SECRET>` to `/api/cron/accrue` |

## Deploy to Vercel

1. Push this repo to GitHub (already wired for CI via `.github/workflows/ci.yml`).
2. In Vercel: **Add New → Project → Import** the repository.
3. Add a database: **Storage → Create Database → Neon** (Vercel Marketplace). This automatically injects `DATABASE_URL` into the project.
   - Or create the database at <https://neon.tech> and paste the pooled URL manually.
4. Add environment variables: `JWT_SECRET`, and optionally `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CRON_SECRET`.
5. Deploy. The schema seeds itself on the first request.

Or from the CLI:

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel --prod
```

`vercel.json` registers a daily cron (`5 0 * * *` UTC) that hits `/api/cron/accrue`. On the Vercel Hobby plan, daily cron is supported; set `CRON_SECRET` and Vercel will send it as a Bearer token automatically when configured via Project Settings → Cron Jobs (or remove the secret check for public cron).

## Project structure

```
src/
  app/
    page.tsx                 # Neon landing page
    login/, register/        # Auth pages
    app/                     # Authenticated dashboard (layout + pages)
      page.tsx               # Overview: stats, profit chart, positions, transactions
      bots/                  # Activate & manage AI bots
      deposits/, withdrawals/, transactions/, transfers/, referrals/, profile/
    admin/                   # Admin panel (approvals, bots, users)
    actions/                 # Server Actions (auth, bots, wallet, profile, admin)
    api/health/              # GET /api/health — DB connectivity check
    api/cron/accrue/         # GET /api/cron/accrue — daily profit accrual (cron)
  components/                # Site, app and admin UI components
  lib/
    db.ts                    # Neon/pg pool, schema bootstrap + seed
    auth.ts                  # JWT sessions, bcrypt, route guards
    profit.ts                # Daily accrual engine
    market.ts, format.ts, types.ts
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start dev server on `0.0.0.0:3000` |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run typecheck` | TypeScript check (used by CI) |

## Security notes

- Passwords are hashed with bcrypt (cost 10); sessions use `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies signed with HS256.
- All balance-changing actions run inside SQL transactions with `SELECT ... FOR UPDATE` row locks.
- Never commit `.env.local`; rotate `JWT_SECRET` and admin credentials before going live.
- The deposit addresses are **placeholders for demo purposes** — replace them with real wallet infrastructure before accepting funds.
