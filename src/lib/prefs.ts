import { sql } from "./db";

export const DEFAULT_PREFS: Record<string, string> = {
  notify_trades: "true",
  notify_wallet: "true",
  notify_bots: "true",
  notify_security: "true",
  notify_announcements: "true",
  notify_email: "false",
  compact_view: "false",
  currency: "USD",
  timezone: "UTC",
  risk_warning: "true",
  trade_default_leverage: "1",
};

export type UserPrefs = Record<string, string>;

export async function getUserPrefs(userId: number): Promise<UserPrefs> {
  const map: UserPrefs = { ...DEFAULT_PREFS };
  try {
    const res = await sql<{ key: string; value: string }>("SELECT key, value FROM user_prefs WHERE user_id = $1", [userId]);
    for (const row of res.rows) map[row.key] = row.value;
  } catch {
    /* defaults */
  }
  return map;
}

export async function setUserPrefs(userId: number, values: Record<string, string>): Promise<void> {
  for (const [key, value] of Object.entries(values)) {
    await sql(
      `INSERT INTO user_prefs (user_id, key, value, updated_at) VALUES ($1,$2,$3,NOW())
       ON CONFLICT (user_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [userId, key, value],
    );
  }
}
