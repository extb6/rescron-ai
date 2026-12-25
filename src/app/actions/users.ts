"use server";

import { revalidatePath } from "next/cache";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyUser } from "@/lib/notify";
import { sendEventEmail } from "@/lib/email";

export type ActionState = { error?: string; success?: string };

function makeReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "VX";
  for (let i = 0; i < 6; i += 1) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export type AdminUserDetail = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  admin_role: string;
  balance: number;
  bonus_balance: number;
  referral_level: number;
  referral_code: string;
  kyc_status: string;
  status: string;
  ambassador_status: string;
  ambassador_since: string | null;
  trading_blocked: boolean;
  phone: string;
  country: string;
  whatsapp: string;
  telegram: string;
  zangi: string;
  email_verified: boolean;
  created_at: string;
  stats: {
    deposits: number;
    withdrawals: number;
    plans: number;
    bots: number;
    trades: number;
    referrals: number;
    recovery: number;
  };
};

export async function getUserDetailAction(userId: number): Promise<AdminUserDetail | null> {
  await requireAdmin();
  if (!Number.isFinite(userId)) return null;
  const res = await sql<AdminUserDetail>(
    `SELECT id, name, username, email, role, admin_role, balance::float8 AS balance,
            bonus_balance::float8 AS bonus_balance, referral_level, referral_code, kyc_status, status,
            ambassador_status, ambassador_since, trading_blocked, phone, country, whatsapp, telegram, zangi,
            email_verified, created_at
     FROM users WHERE id = $1`,
    [userId],
  );
  const user = res.rows[0];
  if (!user) return null;
  const stats = await sql<AdminUserDetail["stats"]>(
    `SELECT
       (SELECT COALESCE(SUM(amount),0)::float8 FROM deposits WHERE user_id = $1 AND status = 'completed') AS deposits,
       (SELECT COALESCE(SUM(amount),0)::float8 FROM withdrawals WHERE user_id = $1 AND status = 'completed') AS withdrawals,
       (SELECT COUNT(*)::int FROM plan_activations WHERE user_id = $1) AS plans,
       (SELECT COUNT(*)::int FROM bot_activations WHERE user_id = $1) AS bots,
       (SELECT COUNT(*)::int FROM positions WHERE user_id = $1) AS trades,
       (SELECT COUNT(*)::int FROM users WHERE referred_by = $1) AS referrals,
       (SELECT COUNT(*)::int FROM fund_recovery_requests WHERE user_id = $1) AS recovery`,
    [userId],
  );
  return { ...user, stats: stats.rows[0] };
}

export async function adminUpdateUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const country = String(formData.get("country") || "").trim().slice(0, 80);
  const whatsapp = String(formData.get("whatsapp") || "").trim().slice(0, 60);
  const telegram = String(formData.get("telegram") || "").trim().slice(0, 80);
  const zangi = String(formData.get("zangi") || "").trim().slice(0, 60);
  const kycStatus = String(formData.get("kyc_status") || "none");
  const referralLevel = Math.max(0, Math.floor(Number(formData.get("referral_level") || 0)));
  const adminRole = String(formData.get("admin_role") || "").trim().slice(0, 40);
  if (!Number.isFinite(id) || !name || !username || !email) return { error: "Name, username and email are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!["none", "pending", "verified", "rejected"].includes(kycStatus)) return { error: "Invalid KYC status." };

  const clash = await sql("SELECT id FROM users WHERE (username = $1 OR email = $2) AND id <> $3", [username, email, id]);
  if (clash.rowCount && clash.rowCount > 0) return { error: "That username or email belongs to another account." };

  await sql(
    `UPDATE users SET name=$1, username=$2, email=$3, phone=$4, country=$5, whatsapp=$6, telegram=$7, zangi=$8,
            kyc_status=$9, referral_level=$10, admin_role = CASE WHEN role = 'admin' THEN $11 ELSE admin_role END
     WHERE id = $12`,
    [name, username, email, phone, country, whatsapp, telegram, zangi, kycStatus, referralLevel, adminRole || "admin", id],
  );
  revalidatePath("/admin/users");
  return { success: "User profile updated." };
}

export async function adminChangeUserPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const password = String(formData.get("password") || "");
  if (!Number.isFinite(id) || password.length < 8) return { error: "Password must be at least 8 characters." };
  await sql("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(password), id]);
  await notifyUser(id, {
    kind: "security",
    title: "Password updated by support",
    body: "An administrator reset your account password. Sign in with the new password provided by support.",
    link: "/app/settings?tab=security",
    email: {
      event: "password_changed",
      headline: "Your password was reset by support.",
      details: [{ label: "Action", value: "Administrator password reset" }],
    },
  });
  revalidatePath("/admin/users");
  return { success: "Password updated and the user was notified." };
}

export async function adminDeleteUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id === admin.id) return { error: "You cannot delete your own account." };
  const target = await sql<{ role: string }>("SELECT role FROM users WHERE id = $1", [id]);
  if (!target.rows[0]) return { error: "User not found." };
  if (target.rows[0].role === "admin") {
    const admins = await sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM users WHERE role = 'admin'");
    if (Number(admins.rows[0].count) <= 1) return { error: "You cannot delete the last administrator." };
  }
  await sql("DELETE FROM users WHERE id = $1", [id]);
  revalidatePath("/admin/users");
  return { success: "User account deleted." };
}

export async function adminCreateUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "user") === "admin" ? "admin" : "user";
  const adminRole = String(formData.get("admin_role") || "admin").trim().slice(0, 40);
  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const country = String(formData.get("country") || "").trim().slice(0, 80);
  const whatsapp = String(formData.get("whatsapp") || "").trim().slice(0, 60);
  const telegram = String(formData.get("telegram") || "").trim().slice(0, 80);
  const zangi = String(formData.get("zangi") || "").trim().slice(0, 60);

  if (!name || !username || !email || !password) return { error: "Name, username, email and password are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await sql("SELECT id FROM users WHERE email = $1 OR username = $2", [email, username]);
  if (existing.rowCount && existing.rowCount > 0) return { error: "An account with that email or username already exists." };

  let code = makeReferralCode();
  for (let i = 0; i < 5; i += 1) {
    const clash = await sql("SELECT id FROM users WHERE referral_code = $1", [code]);
    if (!clash.rowCount) break;
    code = makeReferralCode();
  }

  const inserted = await sql<{ id: number }>(
    `INSERT INTO users (name, username, email, password_hash, role, admin_role, referral_code, phone, country, whatsapp, telegram, zangi, email_verified)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE) RETURNING id`,
    [name, username, email, await hashPassword(password), role, role === "admin" ? adminRole || "admin" : "", code, phone, country, whatsapp, telegram, zangi],
  );

  await notifyUser(inserted.rows[0].id, {
    kind: "account",
    title: "Welcome to VornexChain",
    body: "An account has been created for you by our team. Explore markets, plans and SpotGride Bots from your dashboard.",
    link: "/app",
    email: {
      event: "welcome",
      headline: `Welcome aboard, ${name.split(" ")[0]}.`,
      details: [
        { label: "Username", value: `@${username}` },
        { label: "Account type", value: role === "admin" ? `Administrator (${adminRole || "admin"})` : "Trader" },
      ],
    },
  }).catch(() => {});

  revalidatePath("/admin/users");
  return { success: `${role === "admin" ? "Administrator" : "User"} account created for ${email}.` };
}

export async function adminSendEmailAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const subject = String(formData.get("subject") || "").trim().slice(0, 160);
  const message = String(formData.get("message") || "").trim();
  if (!Number.isFinite(id) || !subject || message.length < 5) return { error: "Add a subject and message." };
  const res = await sql<{ name: string; email: string }>("SELECT name, email FROM users WHERE id = $1", [id]);
  const target = res.rows[0];
  if (!target) return { error: "User not found." };
  const status = await sendEventEmail({
    to: target.email,
    userId: id,
    name: target.name,
    event: "direct_message",
    subject,
    headline: subject,
    message,
    force: true,
  });
  await notifyUser(id, {
    kind: "system",
    title: `Email from support: ${subject}`,
    body: message.slice(0, 400),
    link: "/app",
  });
  revalidatePath("/admin/users");
  return {
    success:
      status === "sent"
        ? `Email sent to ${target.email}.`
        : `Email queued for ${target.email} (provider status: ${status}).`,
  };
}

export async function adminToggleUserEmailVerifiedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE users SET email_verified = NOT email_verified WHERE id = $1", [id]);
  revalidatePath("/admin/users");
}
