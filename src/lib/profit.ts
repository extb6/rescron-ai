import { sql, withTransaction } from "./db";
import { notifyUser } from "./notify";

const DAY_MS = 86_400_000;

type ActiveRow = {
  id: number;
  user_id: number;
  capital: number;
  balance: number;
  profit: number;
  expires_at: string;
  last_accrued_at: string;
  status: string;
  bot_name: string;
  daily_min: number;
  daily_max: number;
};

/**
 * Accrues daily AI profits for one user's active bot positions.
 * - One payout per elapsed 24h window, between the bot's daily_min / daily_max.
 * - Profits are credited to the user's withdrawable balance.
 * - When a position reaches expires_at the capital is returned and it is marked completed.
 */
export async function accrueUser(userId: number): Promise<void> {
  const res = await sql<ActiveRow>(
    `SELECT a.id, a.user_id, a.capital::float8 AS capital, a.balance::float8 AS balance,
            a.profit::float8 AS profit, a.expires_at, a.last_accrued_at, a.status,
            b.name AS bot_name, b.daily_min::float8 AS daily_min, b.daily_max::float8 AS daily_max
     FROM bot_activations a
     JOIN bots b ON b.id = a.bot_id
     WHERE a.user_id = $1 AND a.status = 'active'`,
    [userId],
  );

  const now = Date.now();
  for (const row of res.rows) {
    const expires = new Date(row.expires_at).getTime();
    const last = new Date(row.last_accrued_at).getTime();
    const until = Math.min(now, expires);
    const days = Math.floor((until - last) / DAY_MS);
    if (days <= 0) continue;

    const noteRef: { value: { userId: number; title: string; body: string } | null } = { value: null };
    await withTransaction(async (client) => {
      const locked = await client.query<ActiveRow>(
        `SELECT a.id, a.user_id, a.capital::float8 AS capital, a.balance::float8 AS balance,
                a.profit::float8 AS profit, a.expires_at, a.last_accrued_at, a.status,
                b.name AS bot_name, b.daily_min::float8 AS daily_min, b.daily_max::float8 AS daily_max
         FROM bot_activations a JOIN bots b ON b.id = a.bot_id
         WHERE a.id = $1 FOR UPDATE`,
        [row.id],
      );
      const act = locked.rows[0];
      if (!act || act.status !== "active") return;

      const actLast = new Date(act.last_accrued_at).getTime();
      const actExpires = new Date(act.expires_at).getTime();
      const cap = Math.min(now, actExpires);
      const stepDays = Math.min(60, Math.floor((cap - actLast) / DAY_MS));
      if (stepDays <= 0) return;

      let totalProfit = 0;
      let totalPct = 0;
      for (let d = 0; d < stepDays; d++) {
        const pct = act.daily_min + Math.random() * (act.daily_max - act.daily_min);
        const profit = Math.round(act.capital * (pct / 100) * 100) / 100;
        totalProfit += profit;
        totalPct += pct;
        const at = new Date(actLast + (d + 1) * DAY_MS);
        await client.query(
          `INSERT INTO bot_histories (user_id, activation_id, bot_id, profit, profit_percent, created_at)
           SELECT $1, $2, bot_id, $3, $4, $5 FROM bot_activations WHERE id = $2`,
          [act.user_id, act.id, profit, pct.toFixed(2), at.toISOString()],
        );
      }

      const newLast = new Date(actLast + stepDays * DAY_MS);
      const completed = now >= actExpires;
      const newProfit = act.profit + totalProfit;
      const newBalance = act.balance + totalProfit;

      await client.query(
        `UPDATE bot_activations
         SET profit = $1, balance = $2, last_accrued_at = $3, status = $4
         WHERE id = $5`,
        [newProfit.toFixed(2), newBalance.toFixed(2), newLast.toISOString(), completed ? "completed" : "active", act.id],
      );

      await client.query(
        `UPDATE users SET balance = balance + $1 WHERE id = $2`,
        [(totalProfit + (completed ? act.capital : 0)).toFixed(2), act.user_id],
      );

      const avgPct = totalPct / stepDays;
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1, 'credit', $2, $3)`,
        [
          act.user_id,
          totalProfit.toFixed(2),
          `Daily AI profit — ${act.bot_name} (${avgPct.toFixed(2)}% × ${stepDays}d)`,
        ],
      );

      if (completed) {
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description)
           VALUES ($1, 'credit', $2, $3)`,
          [act.user_id, act.capital.toFixed(2), `Capital returned — ${act.bot_name}`],
        );
      }
      noteRef.value = {
        userId: act.user_id,
        title: completed ? `${act.bot_name} cycle completed` : `Daily profit from ${act.bot_name}`,
        body: completed
          ? `Earned $${totalProfit.toFixed(2)} and your $${act.capital.toFixed(2)} capital has been returned to your balance.`
          : `$${totalProfit.toFixed(2)} (${avgPct.toFixed(2)}%) was credited to your balance.`,
      };
    });
    if (noteRef.value) {
      await notifyUser(noteRef.value.userId, {
        kind: "bot",
        title: noteRef.value.title,
        body: noteRef.value.body,
        link: "/app/bots",
      });
    }
  }
}

export async function accrueAll(): Promise<number> {
  const res = await sql<{ user_id: number }>(
    "SELECT DISTINCT user_id FROM bot_activations WHERE status = 'active'",
  );
  for (const row of res.rows) {
    await accrueUser(row.user_id);
  }
  return res.rows.length;
}

export function daysRemaining(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / DAY_MS));
}

export function progressPct(createdAt: string, expiresAt: string): number {
  const start = new Date(createdAt).getTime();
  const end = new Date(expiresAt).getTime();
  if (end <= start) return 100;
  return Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100));
}
