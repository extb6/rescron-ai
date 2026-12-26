# VornexChain — All-in-One Financial Ecosystem

[![CI](https://github.com/extb6/rescron-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/extb6/rescron-ai/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/extb6/rescron-ai)

![VornexChain landing page](docs/landing.png)


A modern **Next.js 15 (App Router) + TypeScript + Neon Postgres** full-stack trading platform built under the VornexChain brand (ink-and-blue palette, original logo, favicon and preloader) with neon AI accents. Built to run on **GitHub** and deploy on **Vercel** as a single full-stack app.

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

### Public site
- **Landing page** — animated hero terminal, live market ticker, AI signal feed, portfolio cards, FAQ, VornexChain logo + preloader.
- **Feature pages** (`/features` + 10 dedicated pages) — Stocks & ETFs, Crypto Assets, Fixed Income, Commodities, Stocks, Bonds, ETFs, Futures Trading, Margin Trading, Forex Trading. Each has a full explanation, workflow, specs and an **interactive animated simulator**.
- **Market board** (`/markets`, `/markets/[slug]`) — filter 40+ instruments across 7 asset classes, live chart with 5 ranges, key statistics, 24h range strip, related markets.

### Trading (user side)
- **Trading terminal** (`/app/trade`, `/app/trade/[slug]`) — pick any market, long or short with 1x–30x isolated margin, live chart, order ticket with notional/units/fee/liquidation preview, live P&L polling, close single or all positions, full trade history.
- **Asset classes & products** — Stocks, ETFs, Bonds (Fixed Income), Commodities, Crypto, Forex and Futures. Product label and leverage caps follow the asset class (bonds 3x, stocks/ETFs 5x, others up to instrument max).
- **Portfolio** (`/app/portfolio`) — account value, allocation by asset class, open exposure, realized/unrealized P&L and win rate.

### AI portfolios & wallet
- **Accounts** — register / login / logout, referral codes, profile editing, password change, optional KYC submission.
- **AI bots** — 3 seeded portfolios (Nova, Pulse, Apex) with configurable capital ranges and durations.
- **Daily profit engine** — accrues once per 24h per position, logs `bot_histories` + `transactions`, runs on page load, on "Sync profits", and via Vercel Cron.
- **Wallet** — crypto deposits (USDT/BTC/ETH/USDC), withdrawal requests, internal P2P transfers, full transaction ledger.

### Dashboard shell & notifications
- **Sticky top navbar** — brand favicon on the left; notification bell, profile dropdown (profile, settings, security, help, admin switch, log out) and a menu toggle button at the far right.
- **Popout sidebar** — toggle reveals all user menu items with icons and an expandable **Settings** submenu (Profile & KYC, Security, Notifications, Preferences, Appearance, Help & Support).
- **Mobile quick bar** — sticky bottom bar on mobile with 5 essential destinations; hidden on desktop.
- **Notifications** — automatic events for registration, deposits/withdrawals and approvals, transfers, trades/liquidations, AI payouts, password changes, KYC, support tickets and admin broadcasts. Bell dropdown with unread badge, mark-all-read, 20s live polling, full detail popup and a `/app/notifications` center.
- **Settings** (`/app/settings`) — profile, security, alert preferences, trading defaults, appearance (compact mode) and KYC.
- **Help & support** (`/app/help`) — FAQ and support tickets with admin replies delivered as notifications.

### Admin panel (`/admin`)
- **Same sticky navbar + popout sidebar** with notifications, profile menu and mobile quick bar.
- **Available balance card** — platform balance with quick-access buttons for deposits, payouts, trading desk, users, broadcasts and user-end controls.
- **User management** (`/admin/users`) — credit/debit balances, approve KYC, suspend/activate accounts, send direct notifications.
- **Broadcasts** (`/admin/notifications`) — send targeted or all-user alerts.
- **User-end controls** (`/admin/controls`) — maintenance mode, signup/trading/deposits/withdrawals/bots/referrals switches, announcement banner and support email, applied instantly with no redeploy.
- **Support tickets** (`/admin/support`) — reply to tickets and notify users.
- **Overview** — approve/reject deposits and withdrawals, toggle and create bots, view users and recent activity.
- **Trading desk** (`/admin/trading`) — live book of every open position across users with notional, margin and unrealized P&L; force-close any position.
- **Markets** (`/admin/markets`) — open/close individual instruments and toggle featured markets; closed markets are blocked from new orders immediately.
- **Settings** (`/admin/settings`) — trading fee, minimum margin, deposit/withdrawal minimums and fees, stored in Postgres and applied instantly without redeploy.

![Trading terminal](docs/trade.png)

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
createdb vornexchain
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/vornexchain
```

The schema is created automatically on first request (`src/lib/db.ts`), together with the seeded bots, plans and platform settings. No default admin or demo accounts are created.

### First admin setup

There are no seeded admin or demo accounts. On a fresh database, visit **`/admin/setup`** to create the first administrator account. The setup page is available only once — as soon as an admin exists it locks and redirects to **`/admin/login`**.

Admin sign-in lives at `/admin/login`, separate from the user auth pages. If the admin password is forgotten, use **`/admin/forgot-password`** to request a single-use reset link by email (valid for 60 minutes), or change the password from **Admin → Settings → Admin password** while signed in.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon Postgres pooled connection string (or local Postgres URL) |
| `JWT_SECRET` | ✅ | Long random string used to sign session cookies (`openssl rand -base64 32`) |
| `ADMIN_EMAIL` | – | Operations inbox for admin email notifications (default `admin@vornexchain.pro`) |
| `CRON_SECRET` | – | If set, Vercel Cron must send `Authorization: Bearer <CRON_SECRET>` to `/api/cron/accrue` |

## Deploy to Vercel

1. Push this repo to GitHub (already wired for CI via `.github/workflows/ci.yml`).
2. In Vercel: **Add New → Project → Import** the repository.
3. Add a database: **Storage → Create Database → Neon** (Vercel Marketplace). This automatically injects `DATABASE_URL` into the project.
   - Or create the database at <https://neon.tech> and paste the pooled URL manually.
4. Add environment variables: `JWT_SECRET`, and optionally `ADMIN_EMAIL`, `CRON_SECRET`, plus `RESEND_API_KEY` or SMTP settings for email delivery.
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
    features/, features/[slug]  # Feature index + 10 interactive feature pages
    markets/, markets/[slug]    # Market board + instrument detail
    app/                     # Authenticated dashboard (layout + pages)
      page.tsx               # Overview: stats, profit chart, positions, transactions
      trade/, trade/[slug]   # Multi-asset trading terminal
      portfolio/             # Allocation, exposure, realized P&L
      bots/                  # Activate & manage AI bots
      deposits/, withdrawals/, transactions/, transfers/, referrals/, profile/
    admin/                   # Admin panel: overview, trading, markets, settings
    actions/                 # Server Actions (auth, bots, wallet, trade, profile, admin)
    api/markets/             # Live quote feed
    api/markets/history/     # Chart history per symbol/range
    api/health/              # GET /api/health — DB connectivity check
    api/cron/accrue/         # GET /api/cron/accrue — daily profit accrual (cron)
  components/                # Site, app, markets, features and admin UI components
  lib/
    db.ts                    # Neon/pg pool, schema bootstrap + seed
    auth.ts                  # JWT sessions, bcrypt, route guards
    profit.ts                # Daily accrual engine
    instruments.ts           # 40+ instruments across 7 asset classes
    market.ts, quotes.ts     # Simulated price engine + enabled-market filter
    trade.ts, products.ts    # Positions, P&L, liquidation, leverage caps
    settings.ts              # DB-backed platform settings
    features.ts              # Feature page content model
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
- Market prices, P&L and settlement in the trading terminal are **simulated** by `src/lib/market.ts`; no real orders are routed to an exchange.

## Transfers, bonuses, referrals, plans & email flow

- **Internal transfers** (`/app/transfers`, `/admin/transfers`, `/admin/settings`): admin configures percentage + fixed fee, minimum, maximum and 24-hour per-user limit. Transfers are restricted to active trader accounts; both parties receive an app notification and a branded email.
- **Bonuses** (`/app/bonuses`, `/admin/bonuses`): admin defines bonus rules per feature (or all features) with fixed or percentage rewards triggered by plan activation, AI portfolio activation, first/any approved deposit, referral signup or trade profit. Rewards accumulate in `users.bonus_balance` and can be transferred to `users.balance` at any time.
- **Referrals** (`/app/referrals`, `/admin/referrals`): admin sets referral levels, thresholds, level bonuses and first-deposit commission. Users see their level ladder, multi-level referral tree and referral earnings with one-click transfer to available balance.
- **Feature plans** (`/app/plans`, `/admin/plans`): every feature has range (`min`–`max`) or fixed (single amount) plans, custom uploaded icon/image, duration, daily returns and an optional referral-level unlock requirement. AI bots support the same icon upload and level gating. Activation, earnings and cycle-end events trigger notifications and emails.
- **Email flow** (`/admin/emails`): 58 premium, responsive, inline-CSS templates with the VornexChain logo header, preheader text and a branded referral banner showing live commission and level-bonus amounts. The welcome email introduces the company, features, a "start with little capital" guide and four low-entry plans that deep-link to `/plans?plan=<id>`. Covers referrals, deposits, withdrawals, transfers, plans, SpotGride Bots, trade portfolio, spot positions, bonuses, security (including login alerts), KYC, support, fund recovery, Ambassador tasks and announcements. Deposit and withdrawal requests email the operations inbox *and* send the member a receipt. Delivery uses Resend first with automatic SMTP fallback (Nodemailer, STARTTLS/implicit TLS); configure credentials in Admin → Email Flow or environment variables. Without a provider, events are logged in `email_logs` as `queued`.
- **Clean status wording**: user-facing approvals show *Approved / Declined / Cancelled* only; balance credits use the admin's review note verbatim, never attributing actions to an administrator. User transaction and earnings lists omit received timestamps.

## Payment methods, centered alerts & dashboard design

- **Deposit methods** (`/admin/deposits`): create crypto or bank deposit methods with manual or automatic processing, custom display name, address/bank details, instructions, min/max amounts, per-method fee and instant processing. Users see only the clean display name under **Deposit method** — never the internal processing type.
- **Withdrawal methods** (`/admin/withdrawals`): create crypto, bank withdrawal or bank transfer payout methods with manual or automatic processing, destination details, limits, fees and instant processing. Users see only the display name under **Withdrawal method**.
- **Instant processing**: an automatic method with instant processing enabled is finalized immediately on submission (crediting a deposit or completing a payout, with all notifications, bonus rules and approval emails). Other methods enter the admin review queue on the corresponding page.
- **Centered notifications**: the notification dropdown is centered horizontally inside the dashboard header on both user and admin layouts, with a viewport-safe width and caret, so it stays fully visible on desktop and mobile.
- **Dashboard design**: unified command-center headers, stat tiles with top accent glows, quick-action module grids and consistent panels across user and admin pages.
