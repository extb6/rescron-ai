import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { sql } from "./db";
import type { User } from "./types";

const COOKIE_NAME = "rc_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "vornexchain-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(user: { id: number; role: string; email: string }): Promise<void> {
  const token = await new SignJWT({ uid: user.id, role: user.role, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const uid = Number(payload.uid);
    if (!Number.isFinite(uid)) return null;
    const res = await sql(
      `SELECT id, name, username, email, role, balance::float8 AS balance,
              bonus_balance::float8 AS bonus_balance, referral_level, referral_code,
              referred_by, kyc_status, status, created_at, avatar_url
       FROM users WHERE id = $1`,
      [uid],
    );
    const user = (res.rows[0] as User | undefined) ?? null;
    if (!user || user.status === "suspended") return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

/** True when at least one administrator account exists. Used to gate the one-time setup flow. */
export async function hasAdminAccount(): Promise<boolean> {
  try {
    const res = await sql<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM users WHERE role = 'admin'",
    );
    return Number(res.rows[0]?.count ?? 0) > 0;
  } catch {
    return false;
  }
}

export async function requireAdmin(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/app");
  return user;
}
