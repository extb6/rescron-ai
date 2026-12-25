import crypto from "node:crypto";
import { sql, withTransaction } from "./db";

const RESET_TTL_MINUTES = 60;
const MAX_REQUESTS_PER_WINDOW = 3;
const WINDOW_MINUTES = 15;

export function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Create a single-use admin password reset token. Returns null when the account
 * has requested too many resets in the current window.
 */
export async function createAdminPasswordReset(userId: number): Promise<string | null> {
  const recent = await sql<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM password_resets
     WHERE user_id = $1 AND created_at > NOW() - ($2 * INTERVAL '1 minute')`,
    [userId, WINDOW_MINUTES],
  );
  if (Number(recent.rows[0]?.count ?? 0) >= MAX_REQUESTS_PER_WINDOW) return null;

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(token);

  await sql("UPDATE password_resets SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL", [userId]);
  await sql(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 minute'))`,
    [userId, tokenHash, RESET_TTL_MINUTES],
  );
  return token;
}

export async function getValidAdminReset(
  token: string,
): Promise<{ id: number; user_id: number; email: string; name: string } | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const res = await sql<{ id: number; user_id: number; email: string; name: string }>(
      `SELECT pr.id, pr.user_id, u.email, u.name
       FROM password_resets pr
       JOIN users u ON u.id = pr.user_id
       WHERE pr.token_hash = $1
         AND pr.used_at IS NULL
         AND pr.expires_at > NOW()
         AND u.role = 'admin'
       LIMIT 1`,
      [hashResetToken(token)],
    );
    return res.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function consumeAdminPasswordReset(
  token: string,
  passwordHash: string,
): Promise<{ id: number; email: string; name: string; username: string } | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const tokenHash = hashResetToken(token);
  try {
    return await withTransaction(async (client) => {
      const found = await client.query<{ id: number; user_id: number; email: string; name: string; username: string }>(
        `SELECT pr.id, pr.user_id, u.email, u.name, u.username
         FROM password_resets pr
         JOIN users u ON u.id = pr.user_id
         WHERE pr.token_hash = $1
           AND pr.used_at IS NULL
           AND pr.expires_at > NOW()
           AND u.role = 'admin'
         FOR UPDATE OF pr
         LIMIT 1`,
        [tokenHash],
      );
      const row = found.rows[0];
      if (!row) return null;

      await client.query("UPDATE users SET password_hash = $1 WHERE id = $2 AND role = 'admin'", [
        passwordHash,
        row.user_id,
      ]);
      await client.query("UPDATE password_resets SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL", [
        row.user_id,
      ]);
      return { id: row.user_id, email: row.email, name: row.name, username: row.username };
    });
  } catch {
    return null;
  }
}
