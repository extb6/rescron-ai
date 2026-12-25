import { sql, withTransaction } from "./db";
import { notifyUser } from "./notify";
import { money } from "./format";

export type ReferralLevel = {
  id: number;
  level: number;
  name: string;
  min_referrals: number;
  bonus_amount: number;
  bonus_name: string;
  description: string;
  status: boolean;
};

export type BonusRule = {
  id: number;
  name: string;
  feature_slug: string;
  trigger_event: string;
  reward_type: string;
  amount: number;
  percentage: number;
  description: string;
  status: boolean;
  created_at: string;
};

export type BonusReward = {
  id: number;
  user_id: number;
  rule_id: number | null;
  category: string;
  feature_slug: string;
  title: string;
  description: string;
  amount: number;
  status: string;
  reference: string;
  created_at: string;
  settled_at: string | null;
};

export async function getReferralLevels(): Promise<ReferralLevel[]> {
  const res = await sql<ReferralLevel>(
    `SELECT id, level, name, min_referrals, bonus_amount::float8 AS bonus_amount,
            bonus_name, description, status
     FROM referral_levels ORDER BY level ASC`,
  );
  return res.rows;
}

export async function getBonusRules(): Promise<BonusRule[]> {
  const res = await sql<BonusRule>(
    `SELECT id, name, feature_slug, trigger_event, reward_type,
            amount::float8 AS amount, percentage::float8 AS percentage,
            description, status, created_at
     FROM bonus_rules ORDER BY id DESC`,
  );
  return res.rows;
}

export async function getUserReferralCount(userId: number): Promise<number> {
  const res = await sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM users WHERE referred_by = $1", [userId]);
  return Number(res.rows[0]?.count ?? 0);
}

export type UnlockSource = "plan" | "bot" | "task" | "referral" | "admin";

const SOURCE_LABEL: Record<UnlockSource, string> = {
  plan: "Activating a plan",
  bot: "Activating an SpotGride Bot",
  task: "Completing loyalty missions",
  referral: "Growing your referral network",
  admin: "An administrator reward",
};

export async function getUserReferralLevel(userId: number) {
  const levels = (await getReferralLevels()).filter((l) => l.status);
  const [count, userRes] = await Promise.all([
    getUserReferralCount(userId),
    sql<{ referral_level: number }>("SELECT referral_level FROM users WHERE id = $1", [userId]),
  ]);
  const stored = userRes.rows[0]?.referral_level ?? 0;
  const current = [...levels].reverse().find((l) => l.level <= stored) ?? null;
  const next = levels.find((l) => l.level > stored) ?? null;
  return { count, level: current?.level ?? 0, current, next, levels };
}

/**
 * Grants every active loyalty level up to `targetLevel`, awarding each level's
 * loyalty bonus once. Levels never lock plans — they are unlocked by activating
 * plans, activating SpotGride Bots, completing tasks or growing referrals.
 */
export async function unlockReferralLevel(
  userId: number,
  targetLevel: number,
  source: UnlockSource,
): Promise<{ raised: boolean; level: number; unlocked: ReferralLevel[]; bonusTotal: number } | null> {
  if (targetLevel <= 0) return null;
  const levels = (await getReferralLevels())
    .filter((l) => l.status && l.level <= targetLevel)
    .sort((a, b) => a.level - b.level);
  if (levels.length === 0) return null;

  const top = levels[levels.length - 1];
  const outcome = await withTransaction(async (client) => {
    const userRes = await client.query<{ referral_level: number }>(
      "SELECT referral_level FROM users WHERE id = $1 FOR UPDATE",
      [userId],
    );
    const user = userRes.rows[0];
    if (!user) return null;

    const unlocked: ReferralLevel[] = [];
    let bonusTotal = 0;

    for (const level of levels) {
      const existing = await client.query(
        "SELECT id FROM bonus_rewards WHERE user_id = $1 AND reference = $2 LIMIT 1",
        [userId, `LEVEL-${level.level}`],
      );
      if (existing.rowCount && existing.rowCount > 0) continue;

      const title = level.bonus_name?.trim() || `${level.name} level bonus`;
      const description = `${SOURCE_LABEL[source]} · Level ${level.level} loyalty reward`;
      if (level.bonus_amount > 0) {
        await client.query(
          `INSERT INTO bonus_rewards (user_id, category, feature_slug, title, description, amount, status, reference)
           VALUES ($1,'level','loyalty',$2,$3,$4,'available',$5)`,
          [userId, title, description, level.bonus_amount.toFixed(2), `LEVEL-${level.level}`],
        );
        await client.query("UPDATE users SET bonus_balance = bonus_balance + $1 WHERE id = $2", [
          level.bonus_amount.toFixed(2),
          userId,
        ]);
        bonusTotal += level.bonus_amount;
      }
      unlocked.push(level);
    }

    const raised = top.level > user.referral_level;
    if (raised) {
      await client.query("UPDATE users SET referral_level = $1 WHERE id = $2", [top.level, userId]);
    }
    return { raised, level: Math.max(top.level, user.referral_level), unlocked, bonusTotal };
  });

  if (!outcome) return null;

  if (outcome.raised || outcome.unlocked.length > 0) {
    const bonusName = top.bonus_name?.trim() || `${top.name} level bonus`;
    const unlockedNames = outcome.unlocked.map((l) => l.bonus_name?.trim() || l.name);
    await notifyUser(userId, {
      kind: "bonus",
      title: `Level ${top.level} unlocked — ${top.name}`,
      body:
        outcome.bonusTotal > 0
          ? `${SOURCE_LABEL[source]} unlocked ${bonusName} and ${money(outcome.bonusTotal)} in loyalty rewards. Transfer them to your available balance anytime.`
          : `${SOURCE_LABEL[source]} unlocked ${top.name} status.`,
      link: "/app/referrals",
      email: {
        event: "referral_level",
        headline: `Welcome to ${top.name}.`,
        details: [
          { label: "Level", value: `${top.level} · ${top.name}` },
          { label: "Loyalty bonus", value: bonusName },
          ...(outcome.bonusTotal > 0 ? [{ label: "Reward credited", value: money(outcome.bonusTotal) }] : []),
          { label: "Unlocked via", value: SOURCE_LABEL[source] },
          ...(unlockedNames.length > 1 ? [{ label: "Rewards earned", value: unlockedNames.join(", ") }] : []),
        ],
      },
    });
  }

  return outcome;
}

/** Recompute a user's referral-count level and award any new level bonuses once. */
export async function syncReferralLevel(userId: number): Promise<ReferralLevel | null> {
  const levels = (await getReferralLevels()).filter((l) => l.status);
  const count = await getUserReferralCount(userId);
  let target: ReferralLevel | null = null;
  for (const l of levels) {
    if (count >= l.min_referrals) target = l;
  }
  if (!target) return null;
  const result = await unlockReferralLevel(userId, target.level, "referral");
  return result?.raised ? target : null;
}

export async function grantBonus(input: {
  userId: number;
  ruleId?: number | null;
  category: string;
  featureSlug?: string;
  title: string;
  description?: string;
  amount: number;
  reference?: string;
  event?: "bonus_credited" | "referral_bonus";
  link?: string;
}): Promise<number | null> {
  const amount = Math.round(Number(input.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) return null;
  await sql(
    `INSERT INTO bonus_rewards (user_id, rule_id, category, feature_slug, title, description, amount, status, reference)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'available',$8)`,
    [
      input.userId,
      input.ruleId ?? null,
      input.category,
      input.featureSlug ?? "",
      input.title,
      input.description ?? "",
      amount.toFixed(2),
      input.reference ?? "",
    ],
  );
  await sql("UPDATE users SET bonus_balance = bonus_balance + $1 WHERE id = $2", [
    amount.toFixed(2),
    input.userId,
  ]);
  await notifyUser(input.userId, {
    kind: "bonus",
    title: `${money(amount)} bonus credited`,
    body: `${input.title} — ${input.description || "Transfer your bonus to your available balance anytime."}`,
    link: input.link ?? "/app/bonuses",
    email: {
      event: input.event ?? "bonus_credited",
      headline: `${money(amount)} added to your bonus balance.`,
      details: [
        { label: "Reward", value: input.title },
        { label: "Amount", value: money(amount) },
        ...(input.description ? [{ label: "Details", value: input.description }] : []),
      ],
    },
  });
  return amount;
}

/** Apply all active admin-configured bonus rules for a feature + trigger event. */
export async function applyBonusRules(input: {
  userId: number;
  featureSlug: string;
  triggerEvent: string;
  baseAmount: number;
  reference?: string;
}): Promise<void> {
  const rules = await sql<BonusRule>(
    `SELECT id, name, feature_slug, trigger_event, reward_type,
            amount::float8 AS amount, percentage::float8 AS percentage,
            description, status, created_at
     FROM bonus_rules
     WHERE status = TRUE AND trigger_event = $1 AND (feature_slug = $2 OR feature_slug = 'all')
     ORDER BY id ASC`,
    [input.triggerEvent, input.featureSlug],
  );
  for (const r of rules.rows) {
    const value = r.reward_type === "percentage"
      ? Math.round(input.baseAmount * (r.percentage / 100) * 100) / 100
      : r.amount;
    if (value <= 0) continue;
    await grantBonus({
      userId: input.userId,
      ruleId: r.id,
      category: "bonus",
      featureSlug: r.feature_slug,
      title: r.name,
      description: r.description || `Reward for ${input.triggerEvent.replace(/_/g, " ")}`,
      amount: value,
      reference: input.reference,
    });
  }
}

/** Move available bonus rewards into the withdrawable balance. */
export async function settleBonusRewards(
  userId: number,
  rewardIds?: number[],
): Promise<{ amount: number; count: number }> {
  const result = await withTransaction(async (client) => {
    const rows = rewardIds && rewardIds.length > 0
      ? await client.query<{ id: number; amount: string; title: string }>(
          `SELECT id, amount::text, title FROM bonus_rewards
           WHERE user_id = $1 AND status = 'available' AND id = ANY($2::int[]) FOR UPDATE`,
          [userId, rewardIds],
        )
      : await client.query<{ id: number; amount: string; title: string }>(
          `SELECT id, amount::text, title FROM bonus_rewards
           WHERE user_id = $1 AND status = 'available' FOR UPDATE`,
          [userId],
        );

    const total = rows.rows.reduce((s, r) => s + Number(r.amount), 0);
    if (total <= 0) throw new Error("No available bonus rewards to transfer.");

    const bal = await client.query<{ bonus_balance: string }>(
      "SELECT bonus_balance::text FROM users WHERE id = $1 FOR UPDATE",
      [userId],
    );
    if (Number(bal.rows[0].bonus_balance) + 0.001 < total) {
      throw new Error("Bonus balance is lower than the selected rewards.");
    }

    const ids = rows.rows.map((r) => r.id);
    await client.query(
      `UPDATE bonus_rewards SET status = 'transferred', settled_at = NOW()
       WHERE user_id = $1 AND id = ANY($2::int[])`,
      [userId, ids],
    );
    await client.query(
      "UPDATE users SET bonus_balance = bonus_balance - $1, balance = balance + $1 WHERE id = $2",
      [total.toFixed(2), userId],
    );
    await client.query(
      `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)`,
      [userId, total.toFixed(2), "Bonus transferred to available balance"],
    );
    return { amount: total, count: ids.length };
  });

  await notifyUser(userId, {
    kind: "bonus",
    title: `${money(result.amount)} moved to available balance`,
    body: `${result.count} reward${result.count === 1 ? "" : "s"} transferred. Your funds are ready to use or withdraw.`,
    link: "/app/transactions",
    email: {
      event: "bonus_transferred",
      headline: `${money(result.amount)} is ready to use.`,
      details: [
        { label: "Rewards transferred", value: String(result.count) },
        { label: "Amount", value: money(result.amount) },
      ],
    },
  });
  return result;
}

export async function getBonusSummary(userId: number) {
  const res = await sql<{
    bonus_balance: string;
    total_earned: string;
    total_transferred: string;
    available_count: number;
    referral_earned: string;
  }>(
    `SELECT
       (SELECT bonus_balance::text FROM users WHERE id = $1) AS bonus_balance,
       (SELECT COALESCE(SUM(amount),0)::text FROM bonus_rewards WHERE user_id = $1) AS total_earned,
       (SELECT COALESCE(SUM(amount),0)::text FROM bonus_rewards WHERE user_id = $1 AND status = 'transferred') AS total_transferred,
       (SELECT COUNT(*)::int FROM bonus_rewards WHERE user_id = $1 AND status = 'available') AS available_count,
       (SELECT COALESCE(SUM(amount),0)::text FROM bonus_rewards WHERE user_id = $1 AND category = 'referral') AS referral_earned`,
    [userId],
  );
  const r = res.rows[0];
  return {
    bonusBalance: Number(r?.bonus_balance ?? 0),
    totalEarned: Number(r?.total_earned ?? 0),
    totalTransferred: Number(r?.total_transferred ?? 0),
    availableCount: Number(r?.available_count ?? 0),
    referralEarned: Number(r?.referral_earned ?? 0),
  };
}
