"use server";

import { redirect } from "next/navigation";
import { requireAdmin, createSession, hashPassword, verifyPassword } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getBaseUrl, sendEventEmail } from "@/lib/email";
import { consumeAdminPasswordReset, createAdminPasswordReset } from "@/lib/password-reset";

export type AdminAuthState = { error?: string; success?: string };

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function makeReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "VX";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/** One-time bootstrap: creates the first administrator only while none exists. */
export async function setupAdminAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const name = clean(formData.get("name"));
  const username = clean(formData.get("username")).toLowerCase();
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const confirm = clean(formData.get("confirm"));

  if (!name || !username || !email || !password) return { error: "All fields are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };

  let created: { id: number; name: string; username: string; email: string } | null = null;

  try {
    created = await withTransaction(async (client) => {
      // Serialize concurrent setup attempts so only one admin can ever be created.
      await client.query("SELECT pg_advisory_xact_lock(947201)");

      const existingAdmin = await client.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
      if (existingAdmin.rowCount && existingAdmin.rowCount > 0) return null;

      const clash = await client.query("SELECT id FROM users WHERE email = $1 OR username = $2 LIMIT 1", [
        email,
        username,
      ]);
      if (clash.rowCount && clash.rowCount > 0) throw new Error("ADMIN_SETUP_CLASH");

      const hash = await hashPassword(password);
      let code = makeReferralCode();
      for (let i = 0; i < 5; i++) {
        const taken = await client.query("SELECT id FROM users WHERE referral_code = $1", [code]);
        if (!taken.rowCount) break;
        code = makeReferralCode();
      }

      const inserted = await client.query<{ id: number; name: string; username: string; email: string }>(
        `INSERT INTO users (name, username, email, password_hash, role, balance, referral_code, kyc_status)
         VALUES ($1,$2,$3,$4,'admin',0,$5,'verified')
         RETURNING id, name, username, email`,
        [name, username, email, hash, code],
      );
      return inserted.rows[0];
    });
  } catch (err) {
    if (err instanceof Error && err.message === "ADMIN_SETUP_CLASH") {
      return { error: "An account with that email or username already exists." };
    }
    return { error: "Unable to create the administrator account right now. Please try again." };
  }

  if (!created) {
    return { error: "An administrator account already exists. Please sign in instead." };
  }

  await sendEventEmail({
    to: created.email,
    userId: created.id,
    event: "welcome",
    name: created.name,
    headline: "Administrator account ready.",
    intro: "Your one-time setup is complete. You can now sign in to the admin console and manage the platform.",
    details: [
      { label: "Username", value: `@${created.username}` },
      { label: "Role", value: "Administrator" },
    ],
    ctaLabel: "Open admin console",
    ctaHref: "/admin",
  }).catch(() => {});

  redirect("/admin/login?setup=1");
}

export async function adminLoginAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const next = clean(formData.get("next"));

  if (!email || !password) return { error: "Email and password are required." };

  const res = await sql<{ id: number; role: string; email: string; password_hash: string; status: string }>(
    "SELECT id, role, email, password_hash, status FROM users WHERE email = $1",
    [email],
  );
  const user = res.rows[0];
  if (!user || user.role !== "admin" || !(await verifyPassword(password, user.password_hash))) {
    return { error: "Invalid admin credentials." };
  }
  if (user.status === "suspended") {
    return { error: "This administrator account has been suspended." };
  }

  await createSession({ id: user.id, role: user.role, email: user.email });
  if (next && next.startsWith("/") && !next.startsWith("//")) redirect(next);
  redirect("/admin");
}

export async function adminForgotPasswordAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const email = clean(formData.get("email")).toLowerCase();
  if (!email) return { error: "Enter your administrator email address." };

  const generic: AdminAuthState = {
    success:
      "If an administrator account matches that email, a password reset link has been sent. Check your inbox and spam folder.",
  };

  try {
    const res = await sql<{ id: number; name: string; email: string }>(
      "SELECT id, name, email FROM users WHERE email = $1 AND role = 'admin' AND status = 'active' LIMIT 1",
      [email],
    );
    const admin = res.rows[0];
    if (!admin) return generic;

    const token = await createAdminPasswordReset(admin.id);
    if (!token) return generic;

    const resetUrl = `${getBaseUrl()}/admin/reset-password?token=${token}`;
    await sendEventEmail({
      to: admin.email,
      userId: admin.id,
      event: "password_reset",
      name: admin.name,
      headline: "Reset your admin password.",
      intro:
        "We received a request to reset the password for your administrator account. Click the button below to choose a new password.",
      details: [{ label: "Account", value: admin.email }],
      ctaLabel: "Reset password",
      ctaHref: resetUrl,
      footnote:
        "This link expires in 60 minutes and can only be used once. If you did not request a reset, you can safely ignore this email.",
    });
  } catch {
    /* Always return the generic response so account existence is never disclosed. */
  }

  return generic;
}

export async function adminResetPasswordAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const token = clean(formData.get("token"));
  const password = clean(formData.get("password"));
  const confirm = clean(formData.get("confirm"));

  if (!token) return { error: "Missing reset token. Request a new reset link." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };

  const updated = await consumeAdminPasswordReset(token, await hashPassword(password));
  if (!updated) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  await sendEventEmail({
    to: updated.email,
    userId: updated.id,
    event: "password_changed",
    name: updated.name,
    headline: "Your admin password was reset.",
    intro: "Your administrator password has been updated and the reset link is no longer valid.",
    details: [{ label: "Account", value: `@${updated.username}` }],
    ctaLabel: "Sign in to admin",
    ctaHref: "/admin/login",
  }).catch(() => {});

  redirect("/admin/login?reset=1");
}

export async function adminChangePasswordAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const admin = await requireAdmin();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  const confirm = String(formData.get("confirm") || "");

  if (!current || !next) return { error: "Fill in all password fields." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  if (next !== confirm) return { error: "New passwords do not match." };

  const res = await sql<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [admin.id]);
  if (!res.rows[0] || !(await verifyPassword(current, res.rows[0].password_hash))) {
    return { error: "Current password is incorrect." };
  }

  await sql("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(next), admin.id]);
  await sql("UPDATE password_resets SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL", [admin.id]);

  await sendEventEmail({
    to: admin.email,
    userId: admin.id,
    event: "password_changed",
    name: admin.name,
    headline: "Your admin password was updated.",
    intro: "Your administrator password was changed from the admin console.",
    details: [{ label: "Account", value: `@${admin.username}` }],
    ctaLabel: "Open admin console",
    ctaHref: "/admin",
  }).catch(() => {});

  return { success: "Admin password updated." };
}
