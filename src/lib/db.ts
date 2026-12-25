import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { INSTRUMENTS } from "./instruments";
import { DEPOSIT_METHODS } from "./market";
import { FEATURES } from "./features";

type GlobalDb = {
  pool?: Pool;
  ready?: Promise<void>;
};

const g = globalThis as unknown as GlobalDb;

export const DEFAULT_BOTS = [
  {
    name: "Vornex Nova",
    slug: "vornex-nova",
    tagline: "Low-risk momentum scalper for steady daily gains.",
    daily_min: 1.5,
    daily_max: 3.2,
    min: 100,
    max: 999,
    duration: 7,
    duration_type: "days",
    color: "cyan",
    logo: "/brand/vornex-mark.png",
  },
  {
    name: "Vornex Pulse",
    slug: "vornex-pulse",
    tagline: "Balanced swing engine tuned for volatile altcoin pairs.",
    daily_min: 2.5,
    daily_max: 4.8,
    min: 500,
    max: 4999,
    duration: 14,
    duration_type: "days",
    color: "violet",
    logo: "/brand/vornex-mark.png",
  },
  {
    name: "Vornex Apex",
    slug: "vornex-apex",
    tagline: "High-conviction leveraged strategy for serious capital.",
    daily_min: 4.0,
    daily_max: 6.5,
    min: 2500,
    max: 24999,
    duration: 30,
    duration_type: "days",
    color: "amber",
    logo: "/brand/vornex-mark.png",
  },
] as const;

export const DEFAULT_SETTINGS: Record<string, string> = {
  deposit_min: "10",
  deposit_fee_pct: "1",
  withdraw_min: "20",
  withdraw_fee_pct: "1",
  transfer_fee_pct: "1",
  transfer_fee_fixed: "0",
  transfer_min: "10",
  transfer_max: "10000",
  transfer_daily_limit: "50000",
  transfers_enabled: "true",
  plans_enabled: "true",
  referral_pct: "5",
  admin_email: "admin@rescron.ai",
  email_from: "no-reply@vornexchain.pro",
  email_from_name: "VornexChain",
  email_enabled: "true",
  trade_fee_pct: "0.05",
  trade_min_margin: "10",
  maintenance_mode: "false",
  signup_enabled: "true",
  trading_enabled: "true",
  deposits_enabled: "true",
  withdrawals_enabled: "true",
  bots_enabled: "true",
  referrals_enabled: "true",
  announcement: "",
  support_email: "support@vornexchain.pro",
  address_USDT_TRC20: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
  address_USDT_ERC20: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
  address_BTC: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  address_ETH: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
  address_USDC_ERC20: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
};

const FEATURED = new Set(["BTC/USD", "NVDA", "SPY", "XAU/USD", "EUR/USD", "ES=F", "TLT"]);

function getPool(): Pool {
  if (!g.pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not configured. Add your Postgres connection string to .env.local.");
    }
    const isLocal = /localhost|127\.0\.0\.1/.test(url);
    g.pool = new Pool({
      connectionString: url,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 10_000,
    });
  }
  return g.pool;
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

async function initSchema(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    // Transaction-scoped advisory lock: safe with pgbouncer/Neon pooling because the
    // backend is pinned for the whole transaction and the lock releases on COMMIT/ROLLBACK.
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = '20000'");
    await client.query("SELECT pg_advisory_xact_lock(91726342)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        balance NUMERIC(16,2) NOT NULL DEFAULT 0,
        referral_code TEXT UNIQUE NOT NULL,
        referred_by INTEGER REFERENCES users(id),
        kyc_status TEXT NOT NULL DEFAULT 'none',
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS password_resets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets(user_id, created_at DESC);
      -- Only one administrator account can ever exist; the one-time setup relies on this.
      CREATE UNIQUE INDEX IF NOT EXISTS idx_single_admin ON users ((role)) WHERE role = 'admin';

      CREATE TABLE IF NOT EXISTS bots (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        daily_min NUMERIC(6,2) NOT NULL,
        daily_max NUMERIC(6,2) NOT NULL,
        min NUMERIC(16,2) NOT NULL,
        max NUMERIC(16,2) NOT NULL,
        duration INTEGER NOT NULL,
        duration_type TEXT NOT NULL DEFAULT 'days',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        color TEXT NOT NULL DEFAULT 'violet',
        logo TEXT NOT NULL DEFAULT '/brand/vornex-mark.png',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bot_activations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        bot_id INTEGER NOT NULL REFERENCES bots(id),
        capital NUMERIC(16,2) NOT NULL,
        balance NUMERIC(16,2) NOT NULL,
        profit NUMERIC(16,2) NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bot_histories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        activation_id INTEGER NOT NULL REFERENCES bot_activations(id) ON DELETE CASCADE,
        bot_id INTEGER NOT NULL REFERENCES bots(id),
        profit NUMERIC(16,2) NOT NULL,
        profit_percent NUMERIC(6,2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'completed',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS deposits (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ref TEXT UNIQUE NOT NULL,
        method TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        address TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS withdrawals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ref TEXT UNIQUE NOT NULL,
        method TEXT NOT NULL,
        address TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS positions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        symbol TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        side TEXT NOT NULL CHECK (side IN ('long','short')),
        product TEXT NOT NULL DEFAULT 'margin',
        leverage NUMERIC(6,2) NOT NULL DEFAULT 1,
        qty NUMERIC(24,8) NOT NULL,
        entry_price NUMERIC(24,8) NOT NULL,
        margin NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'open',
        close_price NUMERIC(24,8),
        realized_pnl NUMERIC(16,2),
        opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        closed_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS instruments (
        symbol TEXT PRIMARY KEY,
        enabled BOOLEAN NOT NULL DEFAULT TRUE,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        sort INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_activations_user ON bot_activations(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_histories_user ON bot_histories(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_deposits_user ON deposits(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_withdrawals_user ON withdrawals(user_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        audience TEXT NOT NULL DEFAULT 'user',
        kind TEXT NOT NULL DEFAULT 'system',
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        link TEXT NOT NULL DEFAULT '',
        read_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS user_prefs (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, key)
      );

      CREATE TABLE IF NOT EXISTS support_tickets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'general',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        admin_reply TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS referral_levels (
        id SERIAL PRIMARY KEY,
        level INTEGER UNIQUE NOT NULL,
        name TEXT NOT NULL,
        min_referrals INTEGER NOT NULL DEFAULT 0,
        bonus_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        bonus_name TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS loyalty_tasks (
        id SERIAL PRIMARY KEY,
        level INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        task_type TEXT NOT NULL DEFAULT 'trade_count',
        target_value NUMERIC(16,2) NOT NULL DEFAULT 1,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bonus_rules (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        feature_slug TEXT NOT NULL DEFAULT 'all',
        trigger_event TEXT NOT NULL DEFAULT 'plan_activation',
        reward_type TEXT NOT NULL DEFAULT 'fixed',
        amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        percentage NUMERIC(6,2) NOT NULL DEFAULT 0,
        description TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bonus_rewards (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rule_id INTEGER REFERENCES bonus_rules(id) ON DELETE SET NULL,
        category TEXT NOT NULL DEFAULT 'bonus',
        feature_slug TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        amount NUMERIC(16,2) NOT NULL,
        status TEXT NOT NULL DEFAULT 'available',
        reference TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        settled_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS plans (
        id SERIAL PRIMARY KEY,
        feature_slug TEXT NOT NULL DEFAULT 'stocks-etfs',
        name TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        amount_type TEXT NOT NULL DEFAULT 'range',
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        fixed_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        duration INTEGER NOT NULL DEFAULT 30,
        daily_min NUMERIC(6,2) NOT NULL DEFAULT 0,
        daily_max NUMERIC(6,2) NOT NULL DEFAULT 0,
        required_referral_level INTEGER NOT NULL DEFAULT 0,
        unlock_level INTEGER NOT NULL DEFAULT 0,
        payout_frequency TEXT NOT NULL DEFAULT 'daily',
        icon TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS plan_activations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        capital NUMERIC(16,2) NOT NULL,
        profit NUMERIC(16,2) NOT NULL DEFAULT 0,
        pending_payout NUMERIC(16,2) NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        payout_frequency TEXT NOT NULL DEFAULT 'daily',
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_payout_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ended_notified BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS plan_histories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        activation_id INTEGER NOT NULL REFERENCES plan_activations(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        profit NUMERIC(16,2) NOT NULL,
        profit_percent NUMERIC(6,2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transfers (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        to_email TEXT NOT NULL,
        event TEXT NOT NULL,
        subject TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'sent',
        provider TEXT NOT NULL DEFAULT '',
        error TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS payment_methods (
        id SERIAL PRIMARY KEY,
        direction TEXT NOT NULL CHECK (direction IN ('deposit','withdrawal')),
        category TEXT NOT NULL DEFAULT 'crypto' CHECK (category IN ('crypto','bank','bank_transfer')),
        processing TEXT NOT NULL DEFAULT 'manual' CHECK (processing IN ('manual','automatic')),
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        network TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        instructions TEXT NOT NULL DEFAULT '',
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 10,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 100000,
        fee_pct NUMERIC(6,2) NOT NULL DEFAULT 0,
        icon TEXT NOT NULL DEFAULT '',
        auto_approve BOOLEAN NOT NULL DEFAULT FALSE,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (direction, slug)
      );

      CREATE INDEX IF NOT EXISTS idx_positions_user ON positions(user_id, opened_at DESC);
      CREATE INDEX IF NOT EXISTS idx_positions_open ON positions(status, user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_notifications_audience ON notifications(audience, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_tickets_user ON support_tickets(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_bonus_rewards_user ON bonus_rewards(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_plan_activations_user ON plan_activations(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_transfers_sender ON transfers(sender_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs(created_at DESC);
    `);

    // Forward-compatible column additions for existing deployments.
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS bonus_balance NUMERIC(16,2) NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_level INTEGER NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE bots ADD COLUMN IF NOT EXISTS required_referral_level INTEGER NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE bot_activations ADD COLUMN IF NOT EXISTS ended_notified BOOLEAN NOT NULL DEFAULT FALSE");

    // Loyalty level + plan payout enhancements.
    const planCols = await client.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'plans' AND column_name IN ('unlock_level','payout_frequency')",
    );
    const existingPlanCols = new Set(planCols.rows.map((r) => r.column_name));
    if (!existingPlanCols.has("unlock_level")) {
      await client.query("ALTER TABLE plans ADD COLUMN unlock_level INTEGER NOT NULL DEFAULT 0");
      await client.query("UPDATE plans SET unlock_level = required_referral_level WHERE required_referral_level > 0");
    }
    if (!existingPlanCols.has("payout_frequency")) {
      await client.query("ALTER TABLE plans ADD COLUMN payout_frequency TEXT NOT NULL DEFAULT 'daily'");
      await client.query(
        "UPDATE plans SET payout_frequency = CASE WHEN name ILIKE '%elite%' THEN 'monthly' WHEN name ILIKE '%pro%' THEN 'weekly' ELSE 'daily' END",
      );
    }
    const botCols = await client.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'bots' AND column_name = 'unlock_level'",
    );
    if (botCols.rowCount === 0) {
      await client.query("ALTER TABLE bots ADD COLUMN unlock_level INTEGER NOT NULL DEFAULT 0");
      await client.query("UPDATE bots SET unlock_level = required_referral_level WHERE required_referral_level > 0");
    }
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS payout_frequency TEXT NOT NULL DEFAULT 'daily'");
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS pending_payout NUMERIC(16,2) NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS last_payout_at TIMESTAMPTZ NOT NULL DEFAULT NOW()");
    await client.query("ALTER TABLE referral_levels ADD COLUMN IF NOT EXISTS bonus_name TEXT NOT NULL DEFAULT ''");
    await client.query(
      `UPDATE referral_levels SET bonus_name = CASE level
         WHEN 1 THEN 'First Spark Bonus'
         WHEN 2 THEN 'Momentum Surge Bonus'
         WHEN 3 THEN 'Vault Opener Bonus'
         WHEN 4 THEN 'Power Player Bonus'
         WHEN 5 THEN 'Legend Circle Bonus'
         ELSE name || ' Loyalty Bonus' END
       WHERE bonus_name = ''`,
    );
    await client.query("CREATE INDEX IF NOT EXISTS idx_loyalty_tasks_level ON loyalty_tasks(level, sort)");

    const botCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM bots");
    if (Number(botCount.rows[0].count) === 0) {
      for (const bot of DEFAULT_BOTS) {
        await client.query(
          `INSERT INTO bots (name, slug, tagline, daily_min, daily_max, min, max, duration, duration_type, color, logo)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (slug) DO NOTHING`,
          [
            bot.name,
            bot.slug,
            bot.tagline,
            bot.daily_min,
            bot.daily_max,
            bot.min,
            bot.max,
            bot.duration,
            bot.duration_type,
            bot.color,
            bot.logo,
          ],
        );
      }
    }

    // Instrument registry (admin can enable/disable or feature markets).
    for (let i = 0; i < INSTRUMENTS.length; i += 1) {
      const inst = INSTRUMENTS[i];
      await client.query(
        `INSERT INTO instruments (symbol, enabled, featured, sort) VALUES ($1, TRUE, $2, $3)
         ON CONFLICT (symbol) DO NOTHING`,
        [inst.symbol, FEATURED.has(inst.symbol), i],
      );
    }

    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      await client.query("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING", [key, value]);
    }
    if (process.env.ADMIN_EMAIL) {
      await client.query("UPDATE settings SET value = $1 WHERE key = 'admin_email'", [process.env.ADMIN_EMAIL.toLowerCase()]);
    }

    const pmCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM payment_methods");
    if (Number(pmCount.rows[0].count) === 0) {
      for (const direction of ["deposit", "withdrawal"] as const) {
        for (let i = 0; i < DEPOSIT_METHODS.length; i += 1) {
          const m = DEPOSIT_METHODS[i];
          await client.query(
            `INSERT INTO payment_methods
               (direction, category, processing, name, slug, currency, network, details, instructions,
                min_amount, max_amount, fee_pct, icon, auto_approve, status, sort)
             VALUES ($1,'crypto','manual',$2,$3,$4,$5,$6,$7,$8,100000,0,$9,FALSE,TRUE,$10)
             ON CONFLICT (direction, slug) DO NOTHING`,
            [
              direction,
              m.label,
              m.id,
              m.label.split(" ")[0],
              m.network,
              m.address,
              direction === "deposit"
                ? `Send the exact amount over ${m.network}. Your balance is credited once the transfer is confirmed.`
                : `Payouts are sent over ${m.network} after your request is processed.`,
              direction === "deposit" ? 10 : 20,
              m.icon,
              i,
            ],
          );
        }
      }
    }

    const levelCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM referral_levels");
    if (Number(levelCount.rows[0].count) === 0) {
      const levels = [
        { level: 1, name: "Trailblazer", min_referrals: 1, bonus_amount: 10, bonus_name: "First Spark Bonus", description: "Kick off your referral network." },
        { level: 2, name: "Builder", min_referrals: 3, bonus_amount: 35, bonus_name: "Momentum Surge Bonus", description: "Grow your circle of traders." },
        { level: 3, name: "Strategist", min_referrals: 5, bonus_amount: 75, bonus_name: "Vault Opener Bonus", description: "Unlock premium plan eligibility." },
        { level: 4, name: "Partner", min_referrals: 10, bonus_amount: 200, bonus_name: "Power Player Bonus", description: "Scale your network and rewards." },
        { level: 5, name: "Ambassador", min_referrals: 25, bonus_amount: 600, bonus_name: "Legend Circle Bonus", description: "Top-tier community leadership." },
      ];
      for (const l of levels) {
        await client.query(
          `INSERT INTO referral_levels (level, name, min_referrals, bonus_amount, bonus_name, description)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (level) DO NOTHING`,
          [l.level, l.name, l.min_referrals, l.bonus_amount, l.bonus_name, l.description],
        );
      }
    }

    const taskCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM loyalty_tasks");
    if (Number(taskCount.rows[0].count) === 0) {
      const tasks = [
        { level: 1, title: "First Blood Deposit", description: "Complete your first deposit to light up your account.", task_type: "deposit_count", target_value: 1, sort: 0 },
        { level: 1, title: "Test the Tape", description: "Open your first market position.", task_type: "trade_count", target_value: 1, sort: 1 },
        { level: 2, title: "Put a Plan to Work", description: "Activate any feature plan.", task_type: "plan_count", target_value: 1, sort: 0 },
        { level: 2, title: "Triple Threat", description: "Open 3 market positions.", task_type: "trade_count", target_value: 3, sort: 1 },
        { level: 3, title: "Half-K Stack", description: "Fund $500 in completed deposits.", task_type: "deposit_total", target_value: 500, sort: 0 },
        { level: 3, title: "Wake the Portfolio", description: "Activate an AI portfolio.", task_type: "bot_count", target_value: 1, sort: 1 },
        { level: 3, title: "Market Reps", description: "Open 8 market positions.", task_type: "trade_count", target_value: 8, sort: 2 },
        { level: 4, title: "Two-K War Chest", description: "Fund $2,000 in completed deposits.", task_type: "deposit_total", target_value: 2000, sort: 0 },
        { level: 4, title: "Double Down", description: "Activate 2 feature plans.", task_type: "plan_count", target_value: 2, sort: 1 },
        { level: 4, title: "Squad Builder", description: "Invite 2 traders who join with your link.", task_type: "referral_count", target_value: 2, sort: 2 },
        { level: 5, title: "Ten-K Treasury", description: "Fund $10,000 in completed deposits.", task_type: "deposit_total", target_value: 10000, sort: 0 },
        { level: 5, title: "Veteran Trader", description: "Open 25 market positions.", task_type: "trade_count", target_value: 25, sort: 1 },
        { level: 5, title: "Bot Fleet", description: "Activate 3 AI portfolios.", task_type: "bot_count", target_value: 3, sort: 2 },
      ];
      for (const t of tasks) {
        await client.query(
          `INSERT INTO loyalty_tasks (level, title, description, task_type, target_value, sort)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [t.level, t.title, t.description, t.task_type, t.target_value, t.sort],
        );
      }
    }

    const ruleCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM bonus_rules");
    if (Number(ruleCount.rows[0].count) === 0) {
      const rules = [
        { name: "Welcome activation reward", feature_slug: "all", trigger_event: "plan_activation", reward_type: "fixed", amount: 10, percentage: 0, description: "Credited when you activate any feature plan." },
        { name: "AI Portfolio launch reward", feature_slug: "ai-bots", trigger_event: "bot_activation", reward_type: "fixed", amount: 15, percentage: 0, description: "Credited on your first AI portfolio activation." },
        { name: "First deposit bonus", feature_slug: "all", trigger_event: "first_deposit", reward_type: "fixed", amount: 10, percentage: 0, description: "Credited after your first approved deposit." },
      ];
      for (const r of rules) {
        await client.query(
          `INSERT INTO bonus_rules (name, feature_slug, trigger_event, reward_type, amount, percentage, description)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [r.name, r.feature_slug, r.trigger_event, r.reward_type, r.amount, r.percentage, r.description],
        );
      }
    }

    const planCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM plans");
    if (Number(planCount.rows[0].count) === 0) {
      for (const f of FEATURES) {
        const tiers = [
          { suffix: "Starter", amount_type: "range", min_amount: 100, max_amount: 999, fixed_amount: 0, daily_min: 1.2, daily_max: 2.4, unlock_level: 0, payout_frequency: "daily" },
          { suffix: "Pro", amount_type: "fixed", min_amount: 0, max_amount: 0, fixed_amount: 1500, daily_min: 2.0, daily_max: 3.6, unlock_level: 1, payout_frequency: "weekly" },
          { suffix: "Elite", amount_type: "range", min_amount: 5000, max_amount: 25000, fixed_amount: 0, daily_min: 3.0, daily_max: 5.2, unlock_level: 2, payout_frequency: "monthly" },
        ];
        for (const t of tiers) {
          await client.query(
            `INSERT INTO plans (feature_slug, name, tagline, description, amount_type, min_amount, max_amount, fixed_amount,
                                duration, daily_min, daily_max, required_referral_level, unlock_level, payout_frequency, icon)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,30,$9,$10,0,$11,$12,'')`,
            [
              f.slug,
              `${f.name} ${t.suffix}`,
              `${t.amount_type === "fixed" ? "Fixed allocation" : "Flexible allocation"} · ${f.badge}`,
              `Dedicated ${f.name.toLowerCase()} allocation with returns paid out on the plan schedule and full capital returned at cycle end.`,
              t.amount_type,
              t.min_amount,
              t.max_amount,
              t.fixed_amount,
              t.daily_min,
              t.daily_max,
              t.unlock_level,
              t.payout_frequency,
            ],
          );
        }
      }
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function ensureDb(): Promise<void> {
  if (!g.ready) {
    g.ready = initSchema().catch((err) => {
      g.ready = undefined;
      throw err;
    });
  }
  await g.ready;
}

export async function sql<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  await ensureDb();
  return getPool().query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  await ensureDb();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
