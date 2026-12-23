"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";

export type ActionState = { error?: string; success?: string };

export async function approveDepositAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  await withTransaction(async (client) => {
    const depRes = await client.query<{ id: number; user_id: number; amount: string; status: string; method: string }>(
      "SELECT id, user_id, amount, status, method FROM deposits WHERE id = $1 FOR UPDATE",
      [id],
    );
    const dep = depRes.rows[0];
    if (!dep || dep.status !== "pending") return;

    await client.query("UPDATE deposits SET status = 'completed' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [dep.amount, dep.user_id]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [dep.user_id, dep.amount, `Deposit confirmed — ${dep.method.replace("_", " ")}`],
    );

    // 5% first-deposit referral commission
    const userRes = await client.query<{ referred_by: number | null }>(
      "SELECT referred_by FROM users WHERE id = $1",
      [dep.user_id],
    );
    const referrerId = userRes.rows[0]?.referred_by;
    if (referrerId) {
      const prior = await client.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM deposits WHERE user_id = $1 AND status = 'completed'",
        [dep.user_id],
      );
      if (Number(prior.rows[0].count) === 1) {
        const bonus = Math.round(Number(dep.amount) * 0.05 * 100) / 100;
        await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [bonus.toFixed(2), referrerId]);
        await client.query(
          "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
          [referrerId, bonus.toFixed(2), "Referral commission (5% of first deposit)"],
        );
      }
    }
  });

  revalidatePath("/admin");
}

export async function rejectDepositAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE deposits SET status = 'rejected' WHERE id = $1 AND status = 'pending'", [id]);
  revalidatePath("/admin");
}

export async function approveWithdrawalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE withdrawals SET status = 'completed' WHERE id = $1 AND status = 'pending'", [id]);
  revalidatePath("/admin");
}

export async function rejectWithdrawalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await withTransaction(async (client) => {
    const res = await client.query<{ id: number; user_id: number; amount: string; fee: string; status: string }>(
      "SELECT id, user_id, amount, fee, status FROM withdrawals WHERE id = $1 FOR UPDATE",
      [id],
    );
    const w = res.rows[0];
    if (!w || w.status !== "pending") return;
    const refund = Number(w.amount) + Number(w.fee);
    await client.query("UPDATE withdrawals SET status = 'rejected' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [refund.toFixed(2), w.user_id]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [w.user_id, refund.toFixed(2), "Withdrawal rejected — funds returned"],
    );
  });
  revalidatePath("/admin");
}

export async function toggleBotAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE bots SET status = NOT status WHERE id = $1", [id]);
  revalidatePath("/admin");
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
  if (!name || !tagline) return { error: "Name and tagline are required." };
  if (![dailyMin, dailyMax, min, max, duration].every(Number.isFinite) || duration < 1) {
    return { error: "Enter valid numeric values." };
  }
  if (dailyMin > dailyMax || min > max) return { error: "Minimum values must not exceed maximum values." };

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6);
  await sql(
    `INSERT INTO bots (name, slug, tagline, daily_min, daily_max, min, max, duration, duration_type, color)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'days',$9)`,
    [name, slug, tagline, dailyMin, dailyMax, min, max, duration, color],
  );
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/app/bots");
  return { success: `Bot "${name}" created.` };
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

/* ---------- Platform settings ---------- */

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const { setSetting } = await import("@/lib/settings");

  const feePct = Number(formData.get("trade_fee_pct"));
  const minMargin = Number(formData.get("trade_min_margin"));
  const depositMin = Number(formData.get("deposit_min"));
  const withdrawMin = Number(formData.get("withdraw_min"));

  if (![feePct, minMargin, depositMin, withdrawMin].every(Number.isFinite)) {
    return { error: "All numeric fields must be valid numbers." };
  }
  if (feePct < 0 || feePct > 5) return { error: "Trading fee must be between 0% and 5%." };
  if (minMargin < 1) return { error: "Minimum margin must be at least $1." };

  await setSetting("trade_fee_pct", String(feePct));
  await setSetting("trade_min_margin", String(minMargin));
  await setSetting("deposit_min", String(depositMin));
  await setSetting("withdraw_min", String(withdrawMin));

  revalidatePath("/admin/settings");
  revalidatePath("/app/trade");
  return { success: "Settings saved. New orders use the updated fees immediately." };
}
