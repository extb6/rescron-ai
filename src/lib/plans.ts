import { sql, withTransaction } from "./db";
import { getControls } from "./controls";
import { money } from "./format";
import { notifyUser } from "./notify";
import { applyBonusRules, syncReferralLevel, unlockReferralLevel } from "./bonuses";
import { FEATURE_BY_SLUG, INITIAL_FEATURE_SLUGS } from "./features";
import { SECTOR_BY_SLUG } from "./sectors";

export type Plan = {
  id: number;
  feature_slug: string;
  name: string;
  tagline: string;
  description: string;
  amount_type: "range" | "fixed";
  min_amount: number;
  max_amount: number;
  fixed_amount: number;
  duration: number;
  daily_min: number;
  daily_max: number;
  unlock_level: number;
  payout_frequency: string;
  icon: string;
  status: boolean;
  created_at: string;
};

export const PAYOUT_FREQUENCIES = ["daily", "weekly", "monthly"] as const;
export type PayoutFrequency = (typeof PAYOUT_FREQUENCIES)[number];

export function payoutFrequencyLabel(value: string): string {
  if (value === "weekly") return "Weekly payouts";
  if (value === "monthly") return "Monthly payouts";
  return "Daily payouts";
}

export function payoutFrequencyDays(value: string): number {
  if (value === "weekly") return 7;
  if (value === "monthly") return 30;
  return 1;
}

export async function getPlans(featureSlug?: string): Promise<Plan[]> {
  const res = await sql<Plan>(
    featureSlug
      ? `SELECT id, feature_slug, name, tagline, description, amount_type,
                min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
                fixed_amount::float8 AS fixed_amount, duration,
                daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
                unlock_level, payout_frequency, icon, status, created_at
         FROM plans WHERE status = TRUE AND feature_slug = $1 ORDER BY unlock_level ASC, id ASC`
      : `SELECT id, feature_slug, name, tagline, description, amount_type,
                min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
                fixed_amount::float8 AS fixed_amount, duration,
                daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
                unlock_level, payout_frequency, icon, status, created_at
         FROM plans WHERE status = TRUE ORDER BY feature_slug ASC, unlock_level ASC, id ASC`,
    featureSlug ? [featureSlug] : [],
  );
  return res.rows;
}

export function planAmountLabel(plan: Pick<Plan, "amount_type" | "min_amount" | "max_amount" | "fixed_amount">): string {
  if (plan.amount_type === "fixed") return money(plan.fixed_amount);
  return `${money(plan.min_amount)} – ${money(plan.max_amount)}`;
}

export function featureName(slug: string): string {
  return (
    SECTOR_BY_SLUG.get(slug)?.name ??
    FEATURE_BY_SLUG.get(slug)?.name ??
    (slug === "ai-bots" ? "SpotGride Bots" : slug.replace(/-/g, " "))
  );
}

export async function activatePlan(
  userId: number,
  planId: number,
  amount: number,
): Promise<{ ok: boolean; error?: string; plan?: Plan }> {
  const controls = await getControls();
  if (!controls.plans_enabled) return { ok: false, error: "Plan activations are temporarily paused." };
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: "Enter a valid amount." };

  try {
    const plan = await withTransaction(async (client) => {
      const pRes = await client.query<Plan>(
        `SELECT id, feature_slug, name, tagline, description, amount_type,
                min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
                fixed_amount::float8 AS fixed_amount, duration,
                daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
                unlock_level, payout_frequency, icon, status, created_at
         FROM plans WHERE id = $1 FOR SHARE`,
        [planId],
      );
      const p = pRes.rows[0];
      if (!p || !p.status) throw new Error("This plan is not available right now.");

      const uRes = await client.query<{ balance: string; referral_level: number; name: string; email: string }>(
        "SELECT balance::text, referral_level, name, email FROM users WHERE id = $1 FOR UPDATE",
        [userId],
      );
      const u = uRes.rows[0];
      if (!u) throw new Error("Account not found.");

      if (p.amount_type === "fixed") {
        if (Math.abs(amount - p.fixed_amount) > 0.001) {
          throw new Error(`This is a fixed plan. The amount is ${money(p.fixed_amount)}.`);
        }
      } else if (amount < p.min_amount || amount > p.max_amount) {
        throw new Error(`Amount must be between ${money(p.min_amount)} and ${money(p.max_amount)}.`);
      }

      const sectorRes = await client.query<{ min_level: number }>(
        "SELECT min_level FROM sector_settings WHERE slug = $1",
        [p.feature_slug],
      );
      const requiredLevel = sectorRes.rows[0]?.min_level ?? 0;
      if (requiredLevel > 0 && Number(u.referral_level) < requiredLevel) {
        throw new Error(`This sector requires loyalty level ${requiredLevel}. Reach level ${requiredLevel} to activate its plans.`);
      }
      if (Number(u.balance) < amount) throw new Error("Insufficient balance. Deposit funds first.");

      const expiresAt = new Date(Date.now() + p.duration * 86_400_000);
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [amount.toFixed(2), userId]);
      await client.query(
        `INSERT INTO plan_activations (user_id, plan_id, capital, expires_at, status, payout_frequency, last_accrued_at, last_payout_at)
         VALUES ($1,$2,$3,$4,'active',$5,NOW(),NOW())`,
        [userId, p.id, amount.toFixed(2), expiresAt.toISOString(), p.payout_frequency || "daily"],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'debit',$2,$3)`,
        [userId, amount.toFixed(2), `Plan [${p.name}] activated`],
      );
      return p;
    });

    const feature = featureName(plan.feature_slug);
    await notifyUser(userId, {
      kind: "plan",
      title: `${plan.name} activated`,
      body: `${money(amount)} allocated to ${feature}. Daily returns accrue automatically and capital returns at cycle end.`,
      link: "/app/plans",
      email: {
        event: "plan_activated",
        headline: `${plan.name} is live.`,
        details: [
          { label: "Feature", value: feature },
          { label: "Plan", value: plan.name },
          { label: "Allocation", value: money(amount) },
          { label: "Duration", value: `${plan.duration} days` },
          { label: "Daily return", value: `${plan.daily_min}% – ${plan.daily_max}%` },
        ],
        ctaHref: "/app/plans",
      },
    });
    await applyBonusRules({
      userId,
      featureSlug: plan.feature_slug,
      triggerEvent: "plan_activation",
      baseAmount: amount,
      reference: `PLAN-${plan.id}`,
    });
    if (plan.unlock_level > 0) {
      await unlockReferralLevel(userId, plan.unlock_level, "plan").catch(() => {});
    }
    await syncReferralLevel(userId).catch(() => {});
    return { ok: true, plan };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not activate plan." };
  }
}

export type SectorSettingRow = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  min_level: number;
  status: boolean;
};

export async function getSectorSettings(): Promise<SectorSettingRow[]> {
  try {
    const res = await sql<SectorSettingRow>(
      `SELECT slug, name, tagline, description, min_level::int AS min_level, status FROM sector_settings ORDER BY name ASC`,
    );
    return res.rows;
  } catch {
    return [];
  }
}

/** Picks one recommended plan per sector from the original feature set (homepage only). */
export async function getRecommendedPlans(limit = 4): Promise<Plan[]> {
  const plans = (await getPlans()).filter((p) => INITIAL_FEATURE_SLUGS.has(p.feature_slug));
  const seen = new Set<string>();
  const picked: Plan[] = [];
  for (const p of plans) {
    if (!/recommended/i.test(p.tagline)) continue;
    if (seen.has(p.feature_slug)) continue;
    seen.add(p.feature_slug);
    picked.push(p);
  }
  for (const p of plans) {
    if (picked.length >= limit) break;
    if (seen.has(p.feature_slug)) continue;
    seen.add(p.feature_slug);
    picked.push(p);
  }
  return picked.slice(0, limit);
}
