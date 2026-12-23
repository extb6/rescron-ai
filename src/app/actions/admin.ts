"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { setSetting } from "@/lib/settings";
import { notifyAdmins, notifyAllUsers, notifyUser } from "@/lib/notify";
import { sendEventEmail } from "@/lib/email";
import { applyBonusRules, syncReferralLevel } from "@/lib/bonuses";
import { money } from "@/lib/format";
import { methodLabel } from "@/lib/market";
import { FEATURE_BY_SLUG } from "@/lib/features";

export type ActionState = { error?: string; success?: string };

const DEFAULT_ICON = "/brand/vornex-mark.png";

function validIcon(value: string): string {
  const v = value.trim();
  if (!v) return DEFAULT_ICON;
  if (v.startsWith("/brand/") || v.startsWith("/uploads/")) return v;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 3_000_000) return v;
  return DEFAULT_ICON;
}

/* ---------- Deposits & withdrawals ---------- */

export async function approveDepositAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const reviewNote = String(formData.get("note") || "").trim().slice(0, 160);
  if (!Number.isFinite(id)) return;

  const result: {
    userId: number;
    amount: number;
    method: string;
    description: string;
    referrerId: number | null;
    firstDeposit: boolean;
    pct: number;
  } | null = await withTransaction(async (client) => {
    const depRes = await client.query<{ id: number; user_id: number; amount: string; status: string; method: string }>(
      "SELECT id, user_id, amount, status, method FROM deposits WHERE id = $1 FOR UPDATE",
      [id],
    );
    const dep = depRes.rows[0];
    if (!dep || dep.status !== "pending") return null;

    const prior = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM deposits WHERE user_id = $1 AND status = 'completed'",
      [dep.user_id],
    );
    const firstDeposit = Number(prior.rows[0].count) === 0;

    await client.query("UPDATE deposits SET status = 'completed' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [dep.amount, dep.user_id]);
    const description = reviewNote || `Deposit confirmed — ${methodLabel(dep.method)}`;
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [dep.user_id, dep.amount, description],
    );

    const userRes = await client.query<{ referred_by: number | null }>(
      "SELECT referred_by FROM users WHERE id = $1",
      [dep.user_id],
    );
    const settingsRes = await client.query<{ value: string }>("SELECT value FROM settings WHERE key = 'referral_pct'");
    return {
      userId: dep.user_id,
      amount: Number(dep.amount),
      method: dep.method,
      description,
      referrerId: userRes.rows[0]?.referred_by ?? null,
      firstDeposit,
      pct: Number(settingsRes.rows[0]?.value ?? 5),
    };
  });

  if (!result) return;
  const method = methodLabel(result.method);
  await notifyUser(result.userId, {
    kind: "wallet",
    title: "Deposit approved",
    body: `${money(result.amount)} via ${method} has been approved and credited to your balance.`,
    link: "/app/transactions",
    email: {
      event: "deposit_approved",
      headline: `${money(result.amount)} is now in your balance.`,
      details: [
        { label: "Amount", value: money(result.amount) },
        { label: "Method", value: method },
        { label: "Details", value: result.description },
      ],
    },
  });
  await applyBonusRules({
    userId: result.userId,
    featureSlug: "all",
    triggerEvent: result.firstDeposit ? "first_deposit" : "deposit",
    baseAmount: result.amount,
    reference: `DEPOSIT-${id}`,
  });

  if (result.referrerId && result.firstDeposit && result.pct > 0) {
    const bonus = Math.round(result.amount * (result.pct / 100) * 100) / 100;
    if (bonus > 0) {
      await sql(
        `INSERT INTO bonus_rewards (user_id, category, feature_slug, title, description, amount, status, reference)
         VALUES ($1,'referral','referrals',$2,$3,$4,'available',$5)`,
        [
          result.referrerId,
          `${result.pct}% referral commission`,
          `From your invited trader's first deposit`,
          bonus.toFixed(2),
          `REF-DEP-${id}`,
        ],
      );
      await sql("UPDATE users SET bonus_balance = bonus_balance + $1 WHERE id = $2", [
        bonus.toFixed(2),
        result.referrerId,
      ]);
      await notifyUser(result.referrerId, {
        kind: "bonus",
        title: `${money(bonus)} referral bonus earned`,
        body: `You earned ${money(bonus)} (${result.pct}% of your invited trader's first deposit). Transfer it to your available balance anytime.`,
        link: "/app/referrals",
        email: {
          event: "referral_bonus",
          headline: `${money(bonus)} added to your referral rewards.`,
          details: [
            { label: "Commission", value: `${result.pct}%` },
            { label: "Amount", value: money(bonus) },
            { label: "Source", value: "First approved deposit" },
          ],
        },
      });
      await syncReferralLevel(result.referrerId).catch(() => {});
    }
  }
  revalidatePath("/admin");
  revalidatePath("/app");
}

export async function rejectDepositAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 300);
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string; method: string }>(
    "UPDATE deposits SET status = 'rejected' WHERE id = $1 AND status = 'pending' RETURNING user_id, amount, method",
    [id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "wallet",
      title: "Deposit declined",
      body: note || `Your ${money(Number(res.rows[0].amount))} ${methodLabel(res.rows[0].method)} deposit request was declined. Contact support if you need help.`,
      link: "/app/deposits",
      email: {
        event: "deposit_declined",
        headline: "Your deposit request was declined.",
        details: [
          { label: "Amount", value: money(Number(res.rows[0].amount)) },
          { label: "Method", value: methodLabel(res.rows[0].method) },
          ...(note ? [{ label: "Review note", value: note }] : []),
        ],
      },
    });
  }
  revalidatePath("/admin");
  revalidatePath("/app/deposits");
}

export async function cancelDepositAdminAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string; method: string }>(
    "UPDATE deposits SET status = 'cancelled' WHERE id = $1 AND status = 'pending' RETURNING user_id, amount, method",
    [id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "wallet",
      title: "Deposit cancelled",
      body: `Your ${money(Number(res.rows[0].amount))} ${methodLabel(res.rows[0].method)} deposit request was cancelled.`,
      link: "/app/deposits",
      email: {
        event: "deposit_cancelled",
        details: [
          { label: "Amount", value: money(Number(res.rows[0].amount)) },
          { label: "Method", value: methodLabel(res.rows[0].method) },
        ],
      },
    });
  }
  revalidatePath("/admin");
}

export async function approveWithdrawalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 160);
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string; method: string }>(
    "UPDATE withdrawals SET status = 'completed' WHERE id = $1 AND status = 'pending' RETURNING user_id, amount, method",
    [id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "wallet",
      title: "Withdrawal approved",
      body: `${money(Number(res.rows[0].amount))} via ${methodLabel(res.rows[0].method)} has been approved and sent to your wallet.`,
      link: "/app/withdrawals",
      email: {
        event: "withdrawal_approved",
        headline: `${money(Number(res.rows[0].amount))} is on its way.`,
        details: [
          { label: "Amount", value: money(Number(res.rows[0].amount)) },
          { label: "Method", value: methodLabel(res.rows[0].method) },
          ...(note ? [{ label: "Details", value: note }] : []),
        ],
      },
    });
  }
  revalidatePath("/admin");
  revalidatePath("/app/withdrawals");
}

export async function rejectWithdrawalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 300);
  if (!Number.isFinite(id)) return;
  const refunded: { userId: number; refund: number; method: string } | null = await withTransaction(async (client) => {
    const res = await client.query<{ id: number; user_id: number; amount: string; fee: string; status: string; method: string }>(
      "SELECT id, user_id, amount, fee, status, method FROM withdrawals WHERE id = $1 FOR UPDATE",
      [id],
    );
    const w = res.rows[0];
    if (!w || w.status !== "pending") return null;
    const refund = Number(w.amount) + Number(w.fee);
    await client.query("UPDATE withdrawals SET status = 'rejected' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [refund.toFixed(2), w.user_id]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [w.user_id, refund.toFixed(2), "Withdrawal declined — funds returned"],
    );
    return { userId: w.user_id, refund, method: w.method };
  });
  if (refunded) {
    await notifyUser(refunded.userId, {
      kind: "wallet",
      title: "Withdrawal declined — funds returned",
      body: note || `${money(refunded.refund)} was returned to your available balance after your withdrawal request was declined.`,
      link: "/app/withdrawals",
      email: {
        event: "withdrawal_declined",
        headline: "Your withdrawal was declined.",
        details: [
          { label: "Amount returned", value: money(refunded.refund) },
          { label: "Method", value: methodLabel(refunded.method) },
          ...(note ? [{ label: "Review note", value: note }] : []),
        ],
      },
    });
  }
  revalidatePath("/admin");
  revalidatePath("/app/withdrawals");
}

export async function cancelWithdrawalAdminAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const refunded: { userId: number; refund: number; method: string } | null = await withTransaction(async (client) => {
    const res = await client.query<{ id: number; user_id: number; amount: string; fee: string; status: string; method: string }>(
      "SELECT id, user_id, amount, fee, status, method FROM withdrawals WHERE id = $1 FOR UPDATE",
      [id],
    );
    const w = res.rows[0];
    if (!w || w.status !== "pending") return null;
    const refund = Number(w.amount) + Number(w.fee);
    await client.query("UPDATE withdrawals SET status = 'cancelled' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [refund.toFixed(2), w.user_id]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [w.user_id, refund.toFixed(2), "Withdrawal cancelled — funds returned"],
    );
    return { userId: w.user_id, refund, method: w.method };
  });
  if (refunded) {
    await notifyUser(refunded.userId, {
      kind: "wallet",
      title: "Withdrawal cancelled — funds returned",
      body: `${money(refunded.refund)} was restored to your available balance.`,
      link: "/app/withdrawals",
      email: {
        event: "withdrawal_cancelled",
        details: [
          { label: "Amount returned", value: money(refunded.refund) },
          { label: "Method", value: methodLabel(refunded.method) },
        ],
      },
    });
  }
  revalidatePath("/admin");
}

/* ---------- AI bots (admin plans) ---------- */

export async function toggleBotAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE bots SET status = NOT status WHERE id = $1", [id]);
  revalidatePath("/admin");
  revalidatePath("/admin/plans");
  revalidatePath("/");
  revalidatePath("/app/bots");
}

export async function createBotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim();
  const dailyMin = Number(formData.get("daily_min"));
  const dailyMax = Number(formData.get("daily_max"));
  const min = Number(formData.get("min"));
  const max = Number(formData.get("max"));
  const duration = Number(formData.get("duration"));
  const color = String(formData.get("color") || "violet");
  const level = Math.max(0, Math.floor(Number(formData.get("required_referral_level") || 0)));
  const icon = validIcon(String(formData.get("logo") || ""));
  if (!name || !tagline) return { error: "Name and tagline are required." };
  if (![dailyMin, dailyMax, min, max, duration, level].every(Number.isFinite) || duration < 1) {
    return { error: "Enter valid numeric values." };
  }
  if (dailyMin > dailyMax || min > max) return { error: "Minimum values must not exceed maximum values." };

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6);
  await sql(
    `INSERT INTO bots (name, slug, tagline, daily_min, daily_max, min, max, duration, duration_type, color, logo, required_referral_level)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'days',$9,$10,$11)`,
    [name, slug, tagline, dailyMin, dailyMax, min, max, duration, color, icon, level],
  );
  revalidatePath("/admin");
  revalidatePath("/admin/plans");
  revalidatePath("/");
  revalidatePath("/app/bots");
  return { success: `Bot "${name}" created.` };
}

export async function updateBotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim();
  const dailyMin = Number(formData.get("daily_min"));
  const dailyMax = Number(formData.get("daily_max"));
  const min = Number(formData.get("min"));
  const max = Number(formData.get("max"));
  const duration = Number(formData.get("duration"));
  const color = String(formData.get("color") || "violet");
  const level = Math.max(0, Math.floor(Number(formData.get("required_referral_level") || 0)));
  const icon = validIcon(String(formData.get("logo") || ""));
  if (!Number.isFinite(id) || !name || !tagline) return { error: "Bot ID, name and tagline are required." };
  if (![dailyMin, dailyMax, min, max, duration, level].every(Number.isFinite) || duration < 1) {
    return { error: "Enter valid numeric values." };
  }
  if (dailyMin > dailyMax || min > max) return { error: "Minimum values must not exceed maximum values." };
  await sql(
    `UPDATE bots SET name=$1, tagline=$2, daily_min=$3, daily_max=$4, min=$5, max=$6,
            duration=$7, color=$8, logo=$9, required_referral_level=$10 WHERE id=$11`,
    [name, tagline, dailyMin, dailyMax, min, max, duration, color, icon, level, id],
  );
  revalidatePath("/admin");
  revalidatePath("/admin/plans");
  revalidatePath("/app/bots");
  return { success: `Bot "${name}" updated.` };
}

/* ---------- Feature plans ---------- */

export async function savePlanAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const featureSlug = String(formData.get("feature_slug") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const amountType = String(formData.get("amount_type") || "range") === "fixed" ? "fixed" : "range";
  const minAmount = Number(formData.get("min_amount") || 0);
  const maxAmount = Number(formData.get("max_amount") || 0);
  const fixedAmount = Number(formData.get("fixed_amount") || 0);
  const duration = Number(formData.get("duration") || 30);
  const dailyMin = Number(formData.get("daily_min") || 0);
  const dailyMax = Number(formData.get("daily_max") || 0);
  const requiredLevel = Math.max(0, Math.floor(Number(formData.get("required_referral_level") || 0)));
  const icon = validIcon(String(formData.get("icon") || ""));
  const status = formData.get("status") === "on" || formData.get("status") === "true";

  if (!FEATURE_BY_SLUG.has(featureSlug)) return { error: "Choose a valid feature." };
  if (!name) return { error: "Plan name is required." };
  if (![minAmount, maxAmount, fixedAmount, duration, dailyMin, dailyMax, requiredLevel].every(Number.isFinite)) {
    return { error: "Enter valid numeric values." };
  }
  if (duration < 1 || dailyMin < 0 || dailyMax < dailyMin) return { error: "Enter a valid duration and daily return range." };
  if (amountType === "fixed") {
    if (fixedAmount <= 0) return { error: "Fixed plans need an amount greater than zero." };
  } else if (minAmount <= 0 || maxAmount < minAmount) {
    return { error: "Range plans need a valid minimum and maximum amount." };
  }

  if (id > 0) {
    await sql(
      `UPDATE plans SET feature_slug=$1, name=$2, tagline=$3, description=$4, amount_type=$5,
              min_amount=$6, max_amount=$7, fixed_amount=$8, duration=$9, daily_min=$10, daily_max=$11,
              required_referral_level=$12, icon=$13, status=$14, updated_at=NOW() WHERE id=$15`,
      [featureSlug, name, tagline, description, amountType, minAmount, maxAmount, fixedAmount, duration, dailyMin, dailyMax, requiredLevel, icon, status, id],
    );
  } else {
    await sql(
      `INSERT INTO plans (feature_slug, name, tagline, description, amount_type, min_amount, max_amount,
                          fixed_amount, duration, daily_min, daily_max, required_referral_level, icon, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [featureSlug, name, tagline, description, amountType, minAmount, maxAmount, fixedAmount, duration, dailyMin, dailyMax, requiredLevel, icon, status],
    );
  }
  revalidatePath("/admin/plans");
  revalidatePath("/app/plans");
  return { success: id > 0 ? `Plan "${name}" updated.` : `Plan "${name}" created.` };
}

export async function deletePlanAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM plans WHERE id = $1", [id]);
  revalidatePath("/admin/plans");
  revalidatePath("/app/plans");
}

/* ---------- Bonus rules ---------- */

export async function saveBonusRuleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const name = String(formData.get("name") || "").trim();
  const featureSlug = String(formData.get("feature_slug") || "all").trim();
  const triggerEvent = String(formData.get("trigger_event") || "plan_activation").trim();
  const rewardType = String(formData.get("reward_type") || "fixed") === "percentage" ? "percentage" : "fixed";
  const amount = Number(formData.get("amount") || 0);
  const percentage = Number(formData.get("percentage") || 0);
  const description = String(formData.get("description") || "").trim().slice(0, 300);
  const status = formData.get("status") === "on" || formData.get("status") === "true";

  if (!name) return { error: "Bonus name is required." };
  if (!["all", "ai-bots", ...Array.from(FEATURE_BY_SLUG.keys())].includes(featureSlug)) {
    return { error: "Choose a valid feature." };
  }
  if (!["plan_activation", "bot_activation", "first_deposit", "deposit", "referral_signup", "trade_profit"].includes(triggerEvent)) {
    return { error: "Choose a valid trigger event." };
  }
  if (![amount, percentage].every(Number.isFinite) || amount < 0 || percentage < 0 || percentage > 100) {
    return { error: "Enter a valid bonus amount or percentage." };
  }
  if (rewardType === "fixed" && amount <= 0) return { error: "Fixed bonus amount must be greater than zero." };
  if (rewardType === "percentage" && percentage <= 0) return { error: "Percentage bonus must be greater than zero." };

  if (id > 0) {
    await sql(
      `UPDATE bonus_rules SET name=$1, feature_slug=$2, trigger_event=$3, reward_type=$4,
              amount=$5, percentage=$6, description=$7, status=$8, updated_at=NOW() WHERE id=$9`,
      [name, featureSlug, triggerEvent, rewardType, amount, percentage, description, status, id],
    );
  } else {
    await sql(
      `INSERT INTO bonus_rules (name, feature_slug, trigger_event, reward_type, amount, percentage, description, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [name, featureSlug, triggerEvent, rewardType, amount, percentage, description, status],
    );
  }
  revalidatePath("/admin/bonuses");
  revalidatePath("/app/bonuses");
  return { success: id > 0 ? `Bonus "${name}" updated.` : `Bonus "${name}" created.` };
}

export async function deleteBonusRuleAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM bonus_rules WHERE id = $1", [id]);
  revalidatePath("/admin/bonuses");
}

/* ---------- Referral levels ---------- */

export async function saveReferralLevelAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const level = Math.floor(Number(formData.get("level") || 0));
  const name = String(formData.get("name") || "").trim();
  const minReferrals = Math.floor(Number(formData.get("min_referrals") || 0));
  const bonusAmount = Number(formData.get("bonus_amount") || 0);
  const description = String(formData.get("description") || "").trim().slice(0, 300);
  const status = formData.get("status") === "on" || formData.get("status") === "true";

  if (level < 1 || !name || minReferrals < 1 || !Number.isFinite(bonusAmount) || bonusAmount < 0) {
    return { error: "Enter a valid level, name, referral threshold and bonus amount." };
  }
  const clash = await sql("SELECT id FROM referral_levels WHERE level = $1 AND id <> $2", [level, id]);
  if (clash.rowCount && clash.rowCount > 0) return { error: `Level ${level} already exists.` };

  if (id > 0) {
    await sql(
      `UPDATE referral_levels SET level=$1, name=$2, min_referrals=$3, bonus_amount=$4,
              description=$5, status=$6, updated_at=NOW() WHERE id=$7`,
      [level, name, minReferrals, bonusAmount, description, status, id],
    );
  } else {
    await sql(
      `INSERT INTO referral_levels (level, name, min_referrals, bonus_amount, description, status)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [level, name, minReferrals, bonusAmount, description, status],
    );
  }
  revalidatePath("/admin/referrals");
  revalidatePath("/app/referrals");
  return { success: `Level ${level} saved.` };
}

export async function deleteReferralLevelAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM referral_levels WHERE id = $1", [id]);
  revalidatePath("/admin/referrals");
  revalidatePath("/app/referrals");
}

/* ---------- Trading desk ---------- */

export async function forceClosePositionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const { closePosition } = await import("@/lib/trade");
  await closePosition(id);
  revalidatePath("/admin/trading");
  revalidatePath("/admin");
  revalidatePath("/app/trade");
  revalidatePath("/app/portfolio");
}

/* ---------- Market registry ---------- */

export async function toggleInstrumentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const symbol = String(formData.get("symbol") || "");
  if (!symbol) return;
  await sql("UPDATE instruments SET enabled = NOT enabled, updated_at = NOW() WHERE symbol = $1", [symbol]);
  revalidatePath("/admin/markets");
  revalidatePath("/markets");
  revalidatePath("/app/trade");
}

export async function toggleFeaturedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const symbol = String(formData.get("symbol") || "");
  if (!symbol) return;
  await sql("UPDATE instruments SET featured = NOT featured, updated_at = NOW() WHERE symbol = $1", [symbol]);
  revalidatePath("/admin/markets");
  revalidatePath("/markets");
}

/* ---------- Platform settings, transfer fees & email delivery ---------- */

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fields = [
    "trade_fee_pct", "trade_min_margin", "deposit_min", "deposit_fee_pct",
    "withdraw_min", "withdraw_fee_pct", "transfer_fee_pct", "transfer_fee_fixed",
    "transfer_min", "transfer_max", "transfer_daily_limit", "referral_pct",
  ];
  const values: Record<string, number> = {};
  for (const key of fields) {
    values[key] = Number(formData.get(key) ?? 0);
    if (!Number.isFinite(values[key]) || values[key] < 0) return { error: "All numeric fields must be valid, non-negative numbers." };
  }
  if (values.trade_fee_pct > 5) return { error: "Trading fee must be between 0% and 5%." };
  if (values.trade_min_margin < 1) return { error: "Minimum margin must be at least $1." };
  if (values.transfer_fee_pct > 20) return { error: "Transfer fee percentage must be 20% or less." };
  if (values.transfer_max < values.transfer_min) return { error: "Maximum transfer must be at least the minimum transfer." };
  if (values.transfer_daily_limit < values.transfer_max) return { error: "Daily transfer limit must be at least the maximum single transfer." };
  if (values.referral_pct > 50) return { error: "Referral commission must be 50% or less." };

  for (const key of fields) await setSetting(key, String(values[key]));
  revalidatePath("/admin/settings");
  revalidatePath("/app/transfers");
  revalidatePath("/app/trade");
  return { success: "Fees and limits saved. New requests use the updated values immediately." };
}

export async function saveEmailConfigAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const adminEmail = String(formData.get("admin_email") || "").trim().toLowerCase();
  const fromEmail = String(formData.get("email_from") || "").trim().toLowerCase();
  const fromName = String(formData.get("email_from_name") || "VornexChain").trim().slice(0, 80);
  const supportEmail = String(formData.get("support_email") || "").trim().toLowerCase();
  const resendKey = String(formData.get("resend_api_key") || "").trim();
  const smtpHost = String(formData.get("smtp_host") || "").trim();
  const smtpPort = String(formData.get("smtp_port") || "587").trim();
  const smtpUser = String(formData.get("smtp_user") || "").trim();
  const smtpPass = String(formData.get("smtp_pass") || "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adminEmail)) return { error: "Enter a valid operations email address." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fromEmail)) return { error: "Enter a valid sender email address." };

  await setSetting("admin_email", adminEmail);
  await setSetting("email_from", fromEmail);
  await setSetting("email_from_name", fromName || "VornexChain");
  await setSetting("email_enabled", formData.get("email_enabled") === "on" ? "true" : "false");
  await setSetting("support_email", supportEmail || "support@vornexchain.pro");
  if (resendKey) await setSetting("resend_api_key", resendKey);
  if (smtpHost) await setSetting("smtp_host", smtpHost);
  if (smtpPort) await setSetting("smtp_port", smtpPort);
  if (smtpUser) await setSetting("smtp_user", smtpUser);
  if (smtpPass) await setSetting("smtp_pass", smtpPass);

  revalidatePath("/admin/emails");
  return { success: "Email flow configuration saved." };
}

export async function sendTestEmailAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const to = String(formData.get("to") || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { error: "Enter a valid recipient email." };
  const deliveryStatus = await sendEventEmail({
    to,
    event: "announcement",
    subject: "VornexChain email delivery test",
    headline: "Your email flow is live.",
    intro: "This is a test message from the VornexChain operations console.",
    details: [
      { label: "Event", value: "Template preview & delivery test" },
      { label: "Sender", value: "VornexChain Operations" },
    ],
    force: true,
  });
  revalidatePath("/admin/emails");
  return deliveryStatus === "sent"
    ? { success: `Test email sent to ${to}.` }
    : { error: `Provider status: ${statusLabelForEmail(deliveryStatus)}. Add RESEND_API_KEY or SMTP_HOST to deliver live emails.` };
}

function statusLabelForEmail(status: string): string {
  switch (status) {
    case "sent": return "Delivered";
    case "queued": return "Queued (outbox)";
    case "skipped": return "Disabled";
    default: return status;
  }
}

/* ---------- User-end controls ---------- */

export async function saveControlsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const toggles = [
    "maintenance_mode", "signup_enabled", "trading_enabled", "deposits_enabled",
    "withdrawals_enabled", "bots_enabled", "referrals_enabled",
    "transfers_enabled", "plans_enabled",
  ];
  for (const key of toggles) {
    await setSetting(key, formData.get(key) === "on" ? "true" : "false");
  }
  const announcement = String(formData.get("announcement") || "").trim().slice(0, 300);
  const supportEmail = String(formData.get("support_email") || "").trim().slice(0, 120);
  await setSetting("announcement", announcement);
  await setSetting("support_email", supportEmail || "support@vornexchain.pro");
  revalidatePath("/admin/controls");
  revalidatePath("/admin/emails");
  revalidatePath("/app");
  revalidatePath("/");
  revalidatePath("/login");
  revalidatePath("/register");
  return { success: "User-end controls updated across the platform." };
}

/* ---------- User management ---------- */

export async function adjustUserBalanceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const userId = Number(formData.get("user_id"));
  const direction = String(formData.get("direction") || "credit");
  const amount = Number(formData.get("amount"));
  // The review text is used verbatim for the user's transaction and notification.
  const note = String(formData.get("note") || "").trim().slice(0, 160);
  if (!Number.isFinite(userId) || !Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) {
    return { error: "Enter a valid user and amount between $0.01 and $1,000,000." };
  }
  if (direction !== "credit" && direction !== "debit") return { error: "Choose credit or debit." };

  const res = await sql<{ name: string; email: string; balance: string }>(
    "SELECT name, email, balance::text FROM users WHERE id = $1",
    [userId],
  );
  const target = res.rows[0];
  if (!target) return { error: "User not found." };
  if (direction === "debit" && Number(target.balance) < amount) return { error: "User has insufficient balance." };

  const description = note || (direction === "credit" ? "Balance credited" : "Balance debited");
  await withTransaction(async (client) => {
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [
      (direction === "credit" ? amount : -amount).toFixed(2),
      userId,
    ]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,$2,$3,$4)",
      [userId, direction, amount.toFixed(2), description],
    );
  });
  await notifyUser(userId, {
    kind: "wallet",
    title: direction === "credit" ? `${money(amount)} credited` : `${money(amount)} debited`,
    body: description,
    link: "/app/transactions",
    email: {
      event: "balance_adjustment",
      headline: direction === "credit" ? `${money(amount)} credited to your balance.` : `${money(amount)} debited from your balance.`,
      message: description,
      details: [
        { label: "Amount", value: money(amount) },
        { label: "Details", value: description },
      ],
    },
  });
  await notifyAdmins({
    kind: "account",
    title: "Balance updated",
    body: `${admin.name} ${direction === "credit" ? "credited" : "debited"} ${money(amount)} for ${target.email}.`,
    link: "/admin/users",
  });
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: `${money(amount)} ${direction === "credit" ? "credited to" : "debited from"} ${target.email}.` };
}

export async function setUserStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id === admin.id) return;
  const res = await sql<{ email: string; status: string; name: string }>(
    "UPDATE users SET status = CASE WHEN status = 'suspended' THEN 'active' ELSE 'suspended' END WHERE id = $1 RETURNING email, status, name",
    [id],
  );
  const u = res.rows[0];
  if (u) {
    await notifyUser(id, {
      kind: "security",
      title: u.status === "suspended" ? "Account reactivated" : "Account suspended",
      body:
        u.status === "suspended"
          ? "Your account is active again. Welcome back."
          : "Your account access has been suspended. Please contact support for details.",
      link: u.status === "suspended" ? "/app" : "/",
      email: {
        event: "account_status",
        headline: u.status === "suspended" ? "Your account is active again." : "Your account has been suspended.",
        details: [{ label: "Status", value: u.status }],
      },
    });
  }
  revalidatePath("/admin/users");
}

export async function setUserKycAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") || "");
  if (!Number.isFinite(id) || !["verified", "rejected", "pending"].includes(status)) return;
  await sql("UPDATE users SET kyc_status = $1 WHERE id = $2", [status, id]);
  await notifyUser(id, {
    kind: "account",
    title: `KYC ${status}`,
    body:
      status === "verified"
        ? "Your identity verification is approved. Full account features are unlocked."
        : status === "rejected"
          ? "Your KYC submission was declined. Please contact support or resubmit your details."
          : "Your KYC submission is under review.",
    link: "/app/settings?tab=kyc",
    email: {
      event: "kyc_decision",
      headline: status === "verified" ? "Identity verified." : status === "rejected" ? "Verification declined." : "Verification in review.",
      details: [{ label: "Status", value: status }],
    },
  });
  revalidatePath("/admin/users");
}

/* ---------- Notifications & broadcasts ---------- */

export async function sendNotificationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const audience = String(formData.get("audience") || "all");
  const userId = Number(formData.get("user_id") || 0);
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const link = String(formData.get("link") || "").trim();
  const kind = String(formData.get("kind") || "announcement");
  const sendEmail = formData.get("send_email") === "on";
  if (!title || !body) return { error: "Title and message are required." };
  if (title.length > 120 || body.length > 800) return { error: "Title or message is too long." };
  const email = sendEmail ? { event: "announcement" as const, headline: title, message: body, ctaHref: link.startsWith("/") ? link : "/app" } : undefined;

  if (audience === "user") {
    if (!Number.isFinite(userId) || userId < 1) return { error: "Select a recipient." };
    await notifyUser(userId, { kind, title, body, link: link.startsWith("/") ? link : "", email });
  } else {
    await notifyAllUsers({ kind, title, body, link: link.startsWith("/") ? link : "", email });
  }
  await notifyAdmins({
    kind: "announcement",
    title: "Notification dispatched",
    body: `${admin.name} sent "${title}" to ${audience === "user" ? "one user" : "all users"}.`,
    link: "/admin/notifications",
  });
  revalidatePath("/admin/notifications");
  return { success: audience === "user" ? "Notification sent to user." : "Broadcast sent to all users." };
}

/* ---------- Support tickets ---------- */

export async function replyTicketAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const reply = String(formData.get("reply") || "").trim();
  const status = String(formData.get("status") || "replied");
  if (!Number.isFinite(id) || !reply) return { error: "Write a reply before saving." };
  const res = await sql<{ user_id: number; subject: string }>(
    `UPDATE support_tickets SET admin_reply = $1, status = $2, updated_at = NOW()
     WHERE id = $3 RETURNING user_id, subject`,
    [reply.slice(0, 2000), status === "closed" ? "closed" : "replied", id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "support",
      title: `Support reply: ${res.rows[0].subject}`,
      body: reply.slice(0, 400),
      link: "/app/help",
      email: {
        event: "support_reply",
        headline: `New reply on "${res.rows[0].subject}"`,
        message: reply,
      },
    });
  }
  revalidatePath("/admin/support");
  revalidatePath("/app/help");
  return { success: "Reply sent and user notified." };
}
