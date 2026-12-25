import { getSettings } from "./settings";
import { sql } from "./db";

export type AmbassadorPrivilege = { title: string; description: string };

export const DEFAULT_PRIVILEGES: AmbassadorPrivilege[] = [
  { title: "Boosted referral commission", description: "Earn a higher commission on every referred investment for as long as you remain an ambassador." },
  { title: "Exclusive ambassador badge", description: "A gold ambassador badge appears on your account and profile across the dashboard." },
  { title: "Priority support desk", description: "Jump the queue with a dedicated support channel and faster response times." },
  { title: "Early product access", description: "Get first access to new trade sectors, plans and SpotGride strategies before public launch." },
  { title: "Monthly performance rewards", description: "Top ambassadors receive monthly bonuses based on community growth and engagement." },
  { title: "Official ambassador kit", description: "Branded assets, banners and campaign material to help you represent VornexChain." },
];

export type AmbassadorSettings = {
  enabled: boolean;
  fee: number;
  wallet: string;
  network: string;
  terms: string;
  requirements: string;
  privileges: AmbassadorPrivilege[];
  commissionPct: number;
  minLevel: number;
};

export function parsePrivileges(raw: string | undefined): AmbassadorPrivilege[] {
  if (!raw) return DEFAULT_PRIVILEGES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) {
      return parsed
        .filter((p) => p && typeof p.title === "string")
        .map((p) => ({ title: String(p.title), description: String(p.description || "") }));
    }
  } catch {
    /* fall back to defaults */
  }
  return DEFAULT_PRIVILEGES;
}

export async function getAmbassadorSettings(): Promise<AmbassadorSettings> {
  const s = await getSettings();
  const num = (k: string, f: number) => {
    const n = Number(s[k]);
    return Number.isFinite(n) ? n : f;
  };
  return {
    enabled: s.ambassador_enabled !== "false",
    fee: num("ambassador_fee", 99),
    wallet: s.ambassador_wallet || "",
    network: s.ambassador_network || "USDT TRC20",
    terms: s.ambassador_terms || "",
    requirements: s.ambassador_requirements || "",
    privileges: parsePrivileges(s.ambassador_privileges),
    commissionPct: num("ambassador_commission_pct", 15),
    minLevel: Math.max(0, Math.floor(num("ambassador_min_level", 1))),
  };
}

export type AmbassadorTask = {
  id: number;
  title: string;
  description: string;
  metric: string;
  target_value: number;
  reward: string;
  sort: number;
  status: boolean;
};

export async function getAmbassadorTasks(): Promise<AmbassadorTask[]> {
  try {
    const res = await sql<AmbassadorTask>(
      `SELECT id, title, description, metric, target_value::float8 AS target_value, reward, sort, status
       FROM ambassador_tasks WHERE status = TRUE ORDER BY sort ASC, id ASC`,
    );
    return res.rows;
  } catch {
    return [];
  }
}

export type AmbassadorRequest = {
  id: number;
  user_id: number;
  status: string;
  fee_amount: number;
  payment_ref: string;
  note: string;
  admin_note: string;
  created_at: string;
  reviewed_at: string | null;
  user_name?: string;
  user_email?: string;
  kyc_status?: string;
};

export async function getAmbassadorRequest(userId: number): Promise<AmbassadorRequest | null> {
  try {
    const res = await sql<AmbassadorRequest>(
      `SELECT id, user_id, status, fee_amount::float8 AS fee_amount, payment_ref, note, admin_note, created_at, reviewed_at
       FROM ambassador_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [userId],
    );
    return res.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getAllAmbassadorRequests(): Promise<AmbassadorRequest[]> {
  try {
    const res = await sql<AmbassadorRequest>(
      `SELECT r.id, r.user_id, r.status, r.fee_amount::float8 AS fee_amount, r.payment_ref, r.note, r.admin_note,
              r.created_at, r.reviewed_at, u.name AS user_name, u.email AS user_email, u.kyc_status
       FROM ambassador_requests r JOIN users u ON u.id = r.user_id
       ORDER BY (r.status = 'pending_review') DESC, r.created_at DESC LIMIT 100`,
    );
    return res.rows;
  } catch {
    return [];
  }
}

export type AmbassadorStats = {
  referrals: number;
  deposits: number;
  plans: number;
  active_plans: number;
  bots: number;
};

export async function getAmbassadorStats(userId: number): Promise<AmbassadorStats> {
  const res = await sql<AmbassadorStats>(
    `SELECT
       (SELECT COUNT(*)::int FROM users WHERE referred_by = $1) AS referrals,
       (SELECT COALESCE(SUM(amount),0)::float8 FROM deposits WHERE user_id = $1 AND status = 'completed') AS deposits,
       (SELECT COUNT(*)::int FROM plan_activations WHERE user_id = $1) AS plans,
       (SELECT COUNT(*)::int FROM plan_activations WHERE user_id = $1 AND status = 'active') AS active_plans,
       (SELECT COUNT(*)::int FROM bot_activations WHERE user_id = $1) AS bots`,
    [userId],
  );
  const r = res.rows[0];
  return {
    referrals: Number(r?.referrals ?? 0),
    deposits: Number(r?.deposits ?? 0),
    plans: Number(r?.plans ?? 0),
    active_plans: Number(r?.active_plans ?? 0),
    bots: Number(r?.bots ?? 0),
  };
}

export function ambassadorTaskProgress(metric: string, stats: AmbassadorStats): number {
  switch (metric) {
    case "referrals":
      return stats.referrals;
    case "deposits":
      return stats.deposits;
    case "plans":
      return stats.active_plans || stats.plans;
    case "bots":
      return stats.bots;
    case "shares":
    case "events":
      return 0;
    default:
      return 0;
  }
}
