import { DEFAULT_SETTINGS, sql } from "./db";

export type SettingsMap = Record<string, string>;

export async function getSettings(): Promise<SettingsMap> {
  try {
    const res = await sql<{ key: string; value: string }>("SELECT key, value FROM settings");
    const map: SettingsMap = { ...DEFAULT_SETTINGS };
    for (const row of res.rows) map[row.key] = row.value;
    return map;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function getSetting(key: string, fallback?: string): Promise<string> {
  try {
    const res = await sql<{ value: string }>("SELECT value FROM settings WHERE key = $1", [key]);
    return res.rows[0]?.value ?? fallback ?? DEFAULT_SETTINGS[key] ?? "";
  } catch {
    return fallback ?? DEFAULT_SETTINGS[key] ?? "";
  }
}

export async function setSetting(key: string, value: string): Promise<void> {
  await sql(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1,$2,NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [key, value],
  );
}

export function numSetting(map: SettingsMap, key: string, fallback: number): number {
  const n = Number(map[key]);
  return Number.isFinite(n) ? n : fallback;
}
