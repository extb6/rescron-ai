import { randomBytes } from "crypto";
import { sql } from "./db";
import { sendEventEmail, getBaseUrl } from "./email";

export async function createEmailVerifyToken(userId: number): Promise<string> {
  const token = randomBytes(24).toString("hex");
  await sql("UPDATE users SET email_verify_token = $1 WHERE id = $2", [token, userId]);
  return token;
}

export async function sendVerificationEmail(user: { id: number; name: string; email: string }): Promise<string> {
  const token = await createEmailVerifyToken(user.id);
  const link = `${getBaseUrl()}/verify-email?token=${token}`;
  return sendEventEmail({
    to: user.email,
    userId: user.id,
    name: user.name,
    event: "email_verification",
    headline: "Confirm your email address.",
    message: "Verify your email to keep your contact details current and secure your account.",
    ctaLabel: "Verify email",
    ctaHref: link,
    force: true,
  });
}

export async function verifyEmailToken(token: string): Promise<{ ok: boolean; email?: string; error?: string }> {
  if (!token || token.length < 16) return { ok: false, error: "Invalid verification link." };
  const res = await sql<{ id: number; name: string; email: string }>(
    "UPDATE users SET email_verified = TRUE, email_verify_token = '' WHERE email_verify_token = $1 RETURNING id, name, email",
    [token],
  );
  const user = res.rows[0];
  if (!user) return { ok: false, error: "This verification link is invalid or has already been used." };
  await sendEventEmail({
    to: user.email,
    userId: user.id,
    name: user.name,
    event: "email_verified",
    headline: "Your email is verified.",
    details: [{ label: "Email", value: user.email }],
  }).catch(() => {});
  return { ok: true, email: user.email };
}
