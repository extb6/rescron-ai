"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { sql } from "@/lib/db";
import { createSession, destroySession, getSessionUser, hashPassword, verifyPassword } from "@/lib/auth";
import { accrueUser } from "@/lib/profit";
import { notifyAdmins, notifyUser } from "@/lib/notify";
import { getControls } from "@/lib/controls";
import { syncReferralLevel } from "@/lib/bonuses";
import { sendVerificationEmail } from "@/lib/email-verify";
import { sendUserEmail } from "@/lib/email";

export type ActionState = { error?: string; success?: string };

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function makeReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "VX";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const controls = await getControls();
  if (controls.maintenance_mode) return { error: "Registration is paused for maintenance. Please try again later." };
  if (!controls.signup_enabled) return { error: "New registrations are currently closed." };

  const name = clean(formData.get("name"));
  const username = clean(formData.get("username")).toLowerCase();
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const referral = clean(formData.get("referral")).toUpperCase();
  const phone = clean(formData.get("phone")).slice(0, 40);
  const country = clean(formData.get("country")).slice(0, 80);
  const whatsapp = clean(formData.get("whatsapp")).slice(0, 60);
  const telegram = clean(formData.get("telegram")).slice(0, 80);
  const zangi = clean(formData.get("zangi")).slice(0, 60);

  if (!name || !username || !email || !password) return { error: "All fields are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await sql("SELECT id FROM users WHERE email = $1 OR username = $2", [email, username]);
  if (existing.rowCount && existing.rowCount > 0) return { error: "An account with that email or username already exists." };

  let referredBy: number | null = null;
  if (referral) {
    const ref = await sql<{ id: number }>("SELECT id FROM users WHERE referral_code = $1", [referral]);
    if (ref.rowCount === 0) return { error: "Invalid referral code." };
    referredBy = ref.rows[0].id;
  }

  const hash = await hashPassword(password);
  let code = makeReferralCode();
  for (let i = 0; i < 5; i++) {
    const clash = await sql("SELECT id FROM users WHERE referral_code = $1", [code]);
    if (!clash.rowCount) break;
    code = makeReferralCode();
  }

  const inserted = await sql<{ id: number; role: string; email: string }>(
    `INSERT INTO users (name, username, email, password_hash, referral_code, referred_by, phone, country, whatsapp, telegram, zangi)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id, role, email`,
    [name, username, email, hash, code, referredBy, phone, country, whatsapp, telegram, zangi],
  );
  const user = inserted.rows[0];
  await createSession({ id: user.id, role: user.role, email: user.email });
  await sendVerificationEmail({ id: user.id, name, email }).catch(() => {});
  await notifyUser(user.id, {
    kind: "account",
    title: "Welcome to VornexChain",
    body: "Your account is ready. Explore 40+ markets, activate an SpotGride Bot or make your first deposit.",
    link: "/app",
    email: {
      event: "welcome",
      headline: `Welcome aboard, ${name.split(" ")[0]}.`,
      details: [
        { label: "Username", value: `@${username}` },
        { label: "Referral code", value: code },
      ],
    },
  });
  if (referredBy) {
    await notifyUser(referredBy, {
      kind: "bonus",
      title: `${name} joined using your link`,
      body: "Your referral network is growing. Invite more traders to unlock level rewards and plan access.",
      link: "/app/referrals",
      email: {
        event: "referral_signup",
        headline: `${name} joined your network.`,
        details: [
          { label: "New member", value: name },
          { label: "Username", value: `@${username}` },
        ],
      },
    });
    await syncReferralLevel(referredBy).catch(() => {});
  }
  await notifyAdmins({
    kind: "account",
    title: "New account registered",
    body: `${name} (@${username}) created an account.`,
    link: "/admin/users",
  });
  redirect("/app");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const next = clean(formData.get("next"));

  if (!email || !password) return { error: "Email and password are required." };

  const res = await sql<{ id: number; role: string; email: string; password_hash: string; status: string }>(
    "SELECT id, role, email, password_hash, status FROM users WHERE email = $1",
    [email],
  );
  const user = res.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return { error: "Invalid email or password." };
  }
  if (user.role === "admin") {
    return { error: "Administrator accounts must sign in through the admin console." };
  }
  if (user.status === "suspended") {
    return { error: "This account has been suspended. Contact support." };
  }
  await createSession({ id: user.id, role: user.role, email: user.email });
  await accrueUser(user.id).catch(() => {});
  await syncReferralLevel(user.id).catch(() => {});
  // Security alert for every successful sign-in.
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || h.get("x-real-ip") || "Unknown").split(",")[0].trim();
  const when = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
  await sendUserEmail(user.id, {
    event: "login_alert",
    headline: "New sign-in to your VornexChain account.",
    details: [
      { label: "Account", value: user.email },
      { label: "Time", value: when },
      { label: "IP address", value: ip || "Unknown" },
    ],
  }).catch(() => {});
  if (next && next.startsWith("/") && !next.startsWith("//")) redirect(next);
  redirect("/app");
}

export async function logoutAction(): Promise<void> {
  const user = await getSessionUser().catch(() => null);
  await destroySession();
  if (user?.role === "admin") redirect("/admin/login");
  redirect("/");
}
