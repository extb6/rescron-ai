import { sql, withTransaction } from "./db";
import { notifyUser } from "./notify";
import { money } from "./format";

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

type PlanRow = {
  id: number;
  user_id: number;
  capital: number;
  profit: number;
  pending_payout: number;
  expires_at: string;
  last_accrued_at: string;
  last_payout_at: string;
  payout_frequency: string;
  status: string;
  plan_id: number;
  plan_name: string;
  feature_slug: string;
  daily_min: number;
  daily_max: number;
};

type AccrualNotice = {
  userId: number;
  event: "bot_earnings" | "bot_ended" | "plan_earnings" | "plan_ended";
  title: string;
  body: string;
  details: { label: string; value: string }[];
  link: string;
};

/**
 * Accrues daily returns for one user's active SpotGride Bots and feature plans.
 * - One payout per elapsed 24h window, between the plan's daily_min / daily_max.
 * - Returns are credited to the user's withdrawable balance.
 * - When a position reaches expires_at the capital is returned and it is marked completed.
 */
export async function accrueUser(userId: number): Promise<void> {
  const [botRes, planRes] = await Promise.all([
    sql<ActiveRow>(
      `SELECT a.id, a.user_id, a.capital::float8 AS capital, a.balance::float8 AS balance,
              a.profit::float8 AS profit, a.expires_at, a.last_accrued_at, a.status,
              b.name AS bot_name, b.daily_min::float8 AS daily_min, b.daily_max::float8 AS daily_max
       FROM bot_activations a
       JOIN bots b ON b.id = a.bot_id
       WHERE a.user_id = $1 AND a.status = 'active'`,
      [userId],
    ),
    sql<PlanRow>(
      `SELECT a.id, a.user_id, a.capital::float8 AS capital, a.profit::float8 AS profit,
              a.pending_payout::float8 AS pending_payout, a.expires_at, a.last_accrued_at,
              a.last_payout_at, a.payout_frequency, a.status, a.plan_id,
              p.name AS plan_name, p.feature_slug, p.daily_min::float8 AS daily_min, p.daily_max::float8 AS daily_max
       FROM plan_activations a
       JOIN plans p ON p.id = a.plan_id
       WHERE a.user_id = $1 AND a.status = 'active'`,
      [userId],
    ),
  ]);

  const now = Date.now();
  const notices: AccrualNotice[] = [];

  for (const row of botRes.rows) {
    const expires = new Date(row.expires_at).getTime();
    const last = new Date(row.last_accrued_at).getTime();
    const days = Math.floor((Math.min(now, expires) - last) / DAY_MS);
    if (days <= 0) continue;

    const noteRef: { value: AccrualNotice | null } = { value: null };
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
      const stepDays = Math.min(60, Math.floor((Math.min(now, actExpires) - actLast) / DAY_MS));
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

      const completed = now >= actExpires;
      const newLast = new Date(actLast + stepDays * DAY_MS);
      const newProfit = act.profit + totalProfit;
      const newBalance = act.balance + totalProfit;

      await client.query(
        `UPDATE bot_activations
         SET profit = $1, balance = $2, last_accrued_at = $3, status = $4, ended_notified = $5
         WHERE id = $6`,
        [newProfit.toFixed(2), newBalance.toFixed(2), newLast.toISOString(), completed ? "completed" : "active", completed, act.id],
      );

      await client.query(
        "UPDATE users SET balance = balance + $1 WHERE id = $2",
        [(totalProfit + (completed ? act.capital : 0)).toFixed(2), act.user_id],
      );

      const avgPct = totalPct / stepDays;
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1, 'credit', $2, $3)`,
        [act.user_id, totalProfit.toFixed(2), `Daily AI profit — ${act.bot_name} (${avgPct.toFixed(2)}% × ${stepDays}d)`],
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
        event: completed ? "bot_ended" : "bot_earnings",
        title: completed ? `${act.bot_name} cycle completed` : `Daily profit from ${act.bot_name}`,
        body: completed
          ? `Earned ${money(totalProfit)} and your ${money(act.capital)} capital has been returned to your balance.`
          : `${money(totalProfit)} (${avgPct.toFixed(2)}%) was credited to your balance.`,
        details: [
          { label: "Portfolio", value: act.bot_name },
          { label: "Profit", value: money(totalProfit) },
          ...(completed ? [{ label: "Capital returned", value: money(act.capital) }] : []),
        ],
        link: "/app/bots",
      };
    });
    if (noteRef.value) notices.push(noteRef.value);
  }

  for (const row of planRes.rows) {
    const expires = new Date(row.expires_at).getTime();
    const last = new Date(row.last_accrued_at).getTime();
    const days = Math.floor((Math.min(now, expires) - last) / DAY_MS);
    if (days <= 0) continue;

    const noteRef: { value: AccrualNotice | null } = { value: null };
    await withTransaction(async (client) => {
      const locked = await client.query<PlanRow>(
        `SELECT a.id, a.user_id, a.capital::float8 AS capital, a.profit::float8 AS profit,
                a.pending_payout::float8 AS pending_payout, a.expires_at, a.last_accrued_at,
                a.last_payout_at, a.payout_frequency, a.status, a.plan_id,
                p.name AS plan_name, p.feature_slug, p.daily_min::float8 AS daily_min, p.daily_max::float8 AS daily_max
         FROM plan_activations a JOIN plans p ON p.id = a.plan_id
         WHERE a.id = $1 FOR UPDATE`,
        [row.id],
      );
      const act = locked.rows[0];
      if (!act || act.status !== "active") return;

      const actLast = new Date(act.last_accrued_at).getTime();
      const actExpires = new Date(act.expires_at).getTime();
      const stepDays = Math.min(60, Math.floor((Math.min(now, actExpires) - actLast) / DAY_MS));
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
          `INSERT INTO plan_histories (user_id, activation_id, plan_id, profit, profit_percent, created_at)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [act.user_id, act.id, act.plan_id, profit, pct.toFixed(2), at.toISOString()],
        );
      }

      const completed = now >= actExpires;
      const newLast = new Date(actLast + stepDays * DAY_MS);
      const newProfit = act.profit + totalProfit;
      const freq = act.payout_frequency === "weekly" ? "weekly" : act.payout_frequency === "monthly" ? "monthly" : "daily";
      const intervalDays = freq === "weekly" ? 7 : freq === "monthly" ? 30 : 1;
      const freqLabel = freq === "weekly" ? "Weekly" : freq === "monthly" ? "Monthly" : "Daily";
      const lastPayout = new Date(act.last_payout_at).getTime();
      const payoutDue = completed || now >= lastPayout + intervalDays * DAY_MS;
      const pending = act.pending_payout + totalProfit;
      const payoutAmount = payoutDue ? pending : 0;
      const credit = payoutAmount + (completed ? act.capital : 0);
      const remainingPending = completed ? 0 : Math.max(0, pending - payoutAmount);

      let newLastPayout = act.last_payout_at;
      if (payoutDue) {
        if (completed) {
          newLastPayout = new Date(now).toISOString();
        } else {
          const periods = Math.max(1, Math.floor((Math.min(now, actExpires) - lastPayout) / (intervalDays * DAY_MS)));
          newLastPayout = new Date(lastPayout + periods * intervalDays * DAY_MS).toISOString();
        }
      }

      await client.query(
        `UPDATE plan_activations
         SET profit = $1, pending_payout = $2, last_accrued_at = $3, last_payout_at = $4,
             status = $5, ended_notified = $6
         WHERE id = $7`,
        [
          newProfit.toFixed(2),
          remainingPending.toFixed(2),
          newLast.toISOString(),
          newLastPayout,
          completed ? "completed" : "active",
          completed,
          act.id,
        ],
      );

      if (credit > 0) {
        await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [
          credit.toFixed(2),
          act.user_id,
        ]);
      }

      const avgPct = totalPct / stepDays;
      if (payoutAmount > 0) {
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description)
           VALUES ($1,'credit',$2,$3)`,
          [act.user_id, payoutAmount.toFixed(2), `${freqLabel} earnings — ${act.plan_name} (${avgPct.toFixed(2)}% × ${stepDays}d)`],
        );
      }
      if (completed) {
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description)
           VALUES ($1,'credit',$2,$3)`,
          [act.user_id, act.capital.toFixed(2), `Capital returned — ${act.plan_name}`],
        );
      }

      if (payoutDue) {
        noteRef.value = {
          userId: act.user_id,
          event: completed ? "plan_ended" : "plan_earnings",
          title: completed ? `${act.plan_name} cycle completed` : `${freqLabel} earnings from ${act.plan_name}`,
          body: completed
            ? `Earned ${money(newProfit)} and your ${money(act.capital)} capital has been returned to your balance.`
            : `${money(payoutAmount)} (${avgPct.toFixed(2)}%) was credited to your balance on the ${freq} payout schedule.`,
          details: [
            { label: "Plan", value: act.plan_name },
            { label: "Earnings", value: money(payoutAmount) },
            { label: "Payout schedule", value: freqLabel },
            ...(completed ? [{ label: "Capital returned", value: money(act.capital) }] : []),
          ],
          link: "/app/plans",
        };
      }
    });
    if (noteRef.value) notices.push(noteRef.value);
  }

  for (const n of notices) {
    await notifyUser(n.userId, {
      kind: n.event.includes("plan") ? "plan" : "bot",
      title: n.title,
      body: n.body,
      link: n.link,
      email: {
        event: n.event,
        headline: n.title,
        details: n.details,
        ctaHref: n.link,
      },
    });
  }
}

/** Ensure ended activations are marked completed and receive their end-of-cycle email once. */
export async function sweepEndedActivations(): Promise<void> {
  const bots = await sql<{ id: number; user_id: number; capital: string; profit: string; name: string }>(
    `SELECT a.id, a.user_id, a.capital::text, a.profit::text, b.name
     FROM bot_activations a JOIN bots b ON b.id = a.bot_id
     WHERE a.status = 'completed' AND a.ended_notified = FALSE`,
  );
  for (const b of bots.rows) {
    await sql("UPDATE bot_activations SET status = 'completed', ended_notified = TRUE WHERE id = $1", [b.id]);
    await notifyUser(b.user_id, {
      kind: "bot",
      title: `${b.name} cycle ended`,
      body: `Your ${money(Number(b.capital))} capital and ${money(Number(b.profit))} in returns have been credited to your available balance.`,
      link: "/app/bots",
      email: {
        event: "bot_ended",
        headline: `${b.name} cycle complete.`,
        details: [
          { label: "Portfolio", value: b.name },
          { label: "Total profit", value: money(Number(b.profit)) },
          { label: "Capital returned", value: money(Number(b.capital)) },
        ],
      },
    });
  }
  const plans = await sql<{ id: number; user_id: number; capital: string; profit: string; name: string }>(
    `SELECT a.id, a.user_id, a.capital::text, a.profit::text, p.name
     FROM plan_activations a JOIN plans p ON p.id = a.plan_id
     WHERE a.status = 'completed' AND a.ended_notified = FALSE`,
  );
  for (const p of plans.rows) {
    await sql("UPDATE plan_activations SET status = 'completed', ended_notified = TRUE WHERE id = $1", [p.id]);
    await notifyUser(p.user_id, {
      kind: "plan",
      title: `${p.name} cycle ended`,
      body: `Your ${money(Number(p.capital))} capital and ${money(Number(p.profit))} in returns have been credited to your available balance.`,
      link: "/app/plans",
      email: {
        event: "plan_ended",
        headline: `${p.name} cycle complete.`,
        details: [
          { label: "Plan", value: p.name },
          { label: "Total earnings", value: money(Number(p.profit)) },
          { label: "Capital returned", value: money(Number(p.capital)) },
        ],
      },
    });
  }
}

export async function accrueAll(): Promise<number> {
  // Accrue first so expired activations receive their final profit and capital
  // before the end-of-cycle sweep notifies users.
  const res = await sql<{ user_id: number }>(
    `SELECT DISTINCT user_id FROM (
       SELECT user_id FROM bot_activations WHERE status = 'active'
       UNION
       SELECT user_id FROM plan_activations WHERE status = 'active'
     ) t`,
  );
  for (const row of res.rows) {
    await accrueUser(row.user_id);
  }
  await sweepEndedActivations();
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
