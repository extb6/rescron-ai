import { Pool, type QueryResult, type QueryResultRow } from "pg";

type GlobalDb = {
  pool?: Pool;
  ready?: Promise<void>;
};

const g = globalThis as unknown as GlobalDb;

export const DEFAULT_BOTS = [
  {
    name: "Rescron Nova",
    slug: "rescron-nova",
    tagline: "Low-risk momentum scalper for steady daily gains.",
    daily_min: 1.5,
    daily_max: 3.2,
    min: 100,
    max: 999,
    duration: 7,
    duration_type: "days",
    color: "cyan",
    logo: "/brand/logo-square.png",
  },
  {
    name: "Rescron Pulse",
    slug: "rescron-pulse",
    tagline: "Balanced swing engine tuned for volatile altcoin pairs.",
    daily_min: 2.5,
    daily_max: 4.8,
    min: 500,
    max: 4999,
    duration: 14,
    duration_type: "days",
    color: "violet",
    logo: "/brand/logo-square.png",
  },
  {
    name: "Rescron Apex",
    slug: "rescron-apex",
    tagline: "High-conviction leveraged strategy for serious capital.",
    daily_min: 4.0,
    daily_max: 6.5,
    min: 2500,
    max: 24999,
    duration: 30,
    duration_type: "days",
    color: "amber",
    logo: "/brand/logo-square.png",
  },
] as const;

function getPool(): Pool {
  if (!g.pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not configured. Add your Neon Postgres connection string.");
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
    await client.query("SELECT pg_advisory_lock(91726341)");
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
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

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
        logo TEXT NOT NULL DEFAULT '/brand/logo-square.png',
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

      CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_activations_user ON bot_activations(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_histories_user ON bot_histories(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_deposits_user ON deposits(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_withdrawals_user ON withdrawals(user_id, created_at DESC);
    `);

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

    const bcrypt = await import("bcryptjs");
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@rescron.ai").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "Rescron#2025";
    const existingAdmin = await client.query("SELECT id FROM users WHERE email = $1", [adminEmail]);
    if (existingAdmin.rowCount === 0) {
      const hash = await bcrypt.hash(adminPassword, 10);
      await client.query(
        `INSERT INTO users (name, username, email, password_hash, role, balance, referral_code)
         VALUES ($1,$2,$3,$4,'admin',0,$5) ON CONFLICT (email) DO NOTHING`,
        ["Rescron Admin", "admin", adminEmail, hash, "RCADMIN01"],
      );
    }

    if (process.env.SEED_DEMO !== "false") {
      const demoEmail = "demo@rescron.ai";
      const existingDemo = await client.query("SELECT id FROM users WHERE email = $1", [demoEmail]);
      if (existingDemo.rowCount === 0) {
        const hash = await bcrypt.hash("Demo#2025", 10);
        const demo = await client.query<{ id: number }>(
          `INSERT INTO users (name, username, email, password_hash, role, balance, referral_code)
           VALUES ('Demo Trader','demo',$1,$2,'user',12450.00,'RCDEMO01') RETURNING id`,
          [demoEmail, hash],
        );
        const demoId = demo.rows[0].id;
        const bots = await client.query<{ id: number; daily_min: string; daily_max: string; duration: number }>(
          "SELECT id, daily_min, daily_max, duration FROM bots ORDER BY id ASC LIMIT 2",
        );
        for (let i = 0; i < bots.rows.length; i++) {
          const bot = bots.rows[i];
          const capital = i === 0 ? 4000 : 2500;
          const daysAgo = i === 0 ? 3 : 1;
          const createdAt = new Date(Date.now() - daysAgo * 86400000);
          const expiresAt = new Date(createdAt.getTime() + bot.duration * 86400000);
          const activation = await client.query<{ id: number }>(
            `INSERT INTO bot_activations (user_id, bot_id, capital, balance, profit, expires_at, status, last_accrued_at, created_at)
             VALUES ($1,$2,$3,$3,0,$4,'active',$5,$5) RETURNING id`,
            [demoId, bot.id, capital, expiresAt, createdAt],
          );
          const actId = activation.rows[0].id;
          let accrued = 0;
          for (let d = 0; d < daysAgo; d++) {
            const pct = Number(bot.daily_min) + Math.random() * (Number(bot.daily_max) - Number(bot.daily_min));
            const profit = Math.round(capital * (pct / 100) * 100) / 100;
            accrued += profit;
            const at = new Date(createdAt.getTime() + (d + 1) * 86400000);
            await client.query(
              `INSERT INTO bot_histories (user_id, activation_id, bot_id, profit, profit_percent, created_at)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [demoId, actId, bot.id, profit, pct.toFixed(2), at],
            );
            await client.query(
              `INSERT INTO transactions (user_id, type, amount, description, created_at)
               VALUES ($1,'credit',$2,$3,$4)`,
              [demoId, profit, `Daily AI profit — ${i === 0 ? "Rescron Nova" : "Rescron Pulse"}`, at],
            );
          }
          await client.query(
            "UPDATE bot_activations SET profit = $1, balance = capital + $1 WHERE id = $2",
            [accrued.toFixed(2), actId],
          );
        }
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description, created_at)
           VALUES ($1,'credit',5000,'Deposit via USDT TRC20', NOW() - INTERVAL '4 days'),
                  ($1,'debit',4000,'Bot [Rescron Nova] activation', NOW() - INTERVAL '3 days'),
                  ($1,'debit',2500,'Bot [Rescron Pulse] activation', NOW() - INTERVAL '1 day')`,
          [demoId],
        );
      }
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock(91726341)").catch(() => {});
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
