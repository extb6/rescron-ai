"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { notifyAdmins, notifyAllUsers, notifyUser } from "@/lib/notify";
import { money } from "@/lib/format";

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
    await notifyUser(dep.user_id, {
      kind: "wallet",
      title: "Deposit confirmed",
      body: `${money(Number(dep.amount))} via ${dep.method.replace("_", " ")} has been credited to your balance.`,
      link: "/app/transactions",
    });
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
  const res = await sql<{ user_id: number; amount: string; method: string }>(
    "UPDATE deposits SET status = 'rejected' WHERE id = $1 AND status = 'pending' RETURNING user_id, amount, method",
    [id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "wallet",
      title: "Deposit rejected",
      body: `Your ${money(Number(res.rows[0].amount))} ${res.rows[0].method.replace("_", " ")} deposit could not be confirmed. Contact support if you need help.`,
      link: "/app/deposits",
    });
  }
  revalidatePath("/admin");
}

export async function approveWithdrawalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string; method: string }>(
    "UPDATE withdrawals SET status = 'completed' WHERE id = $1 AND status = 'pending' RETURNING user_id, amount, method",
    [id],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "wallet",
      title: "Withdrawal processed",
      body: `${money(Number(res.rows[0].amount))} via ${res.rows[0].method.replace("_", " ")} has been sent to your wallet.`,
      link: "/app/withdrawals",
    });
  }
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
    await notifyUser(w.user_id, {
      kind: "wallet",
      title: "Withdrawal rejected — funds returned",
      body: `${money(refund)} was returned to your available balance after your withdrawal request was declined.`,
      link: "/app/withdrawals",
    });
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

/* ---------- User-end controls ---------- */

export async function saveControlsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const { setSetting } = await import("@/lib/settings");
  const toggles = [
    "maintenance_mode",
    "signup_enabled",
    "trading_enabled",
    "deposits_enabled",
    "withdrawals_enabled",
    "bots_enabled",
    "referrals_enabled",
  ];
  for (const key of toggles) {
    await setSetting(key, formData.get(key) === "on" ? "true" : "false");
  }
  const announcement = String(formData.get("announcement") || "").trim().slice(0, 300);
  const supportEmail = String(formData.get("support_email") || "").trim().slice(0, 120);
  await setSetting("announcement", announcement);
  await setSetting("support_email", supportEmail || "support@vornexchain.pro");
  revalidatePath("/admin/controls");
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
  const note = String(formData.get("note") || "").trim().slice(0, 160) || "Admin balance adjustment";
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

  await withTransaction(async (client) => {
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [
      (direction === "credit" ? amount : -amount).toFixed(2),
      userId,
    ]);
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,$2,$3,$4)",
      [userId, direction, amount.toFixed(2), note],
    );
  });
  await notifyUser(userId, {
    kind: "wallet",
    title: direction === "credit" ? `$${amount.toFixed(2)} credited` : `$${amount.toFixed(2)} debited`,
    body: note,
    link: "/app/transactions",
  });
  await notifyAdmins({
    kind: "account",
    title: "Balance adjusted",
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
  const res = await sql<{ email: string; status: string }>(
    "UPDATE users SET status = CASE WHEN status = 'suspended' THEN 'active' ELSE 'suspended' END WHERE id = $1 RETURNING email, status",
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
  if (!title || !body) return { error: "Title and message are required." };
  if (title.length > 120 || body.length > 800) return { error: "Title or message is too long." };

  if (audience === "user") {
    if (!Number.isFinite(userId) || userId < 1) return { error: "Select a recipient." };
    await notifyUser(userId, { kind, title, body, link: link.startsWith("/") ? link : "" });
  } else {
    await notifyAllUsers({ kind, title, body, link: link.startsWith("/") ? link : "" });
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
    });
  }
  revalidatePath("/admin/support");
  revalidatePath("/app/help");
  return { success: "Reply sent and user notified." };
}
