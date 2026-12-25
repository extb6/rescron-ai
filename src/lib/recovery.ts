import { getSettings } from "./settings";
import { sql } from "./db";

export type RecoverySettings = {
  enabled: boolean;
  feeType: "fixed" | "percentage";
  feeAmount: number;
  feePct: number;
  wallet: string;
  network: string;
  intro: string;
  terms: string;
  internalDays: number;
  externalDays: number;
};

export async function getRecoverySettings(): Promise<RecoverySettings> {
  const s = await getSettings();
  const num = (k: string, f: number) => {
    const n = Number(s[k]);
    return Number.isFinite(n) ? n : f;
  };
  return {
    enabled: s.recovery_enabled !== "false",
    feeType: s.recovery_fee_type === "percentage" ? "percentage" : "fixed",
    feeAmount: num("recovery_fee_amount", 50),
    feePct: num("recovery_fee_pct", 10),
    wallet: s.recovery_wallet || "",
    network: s.recovery_wallet_network || "USDT TRC20",
    intro: s.recovery_intro || "",
    terms: s.recovery_terms || "",
    internalDays: Math.max(1, Math.floor(num("recovery_internal_days", 3))),
    externalDays: Math.max(1, Math.floor(num("recovery_external_days", 5))),
  };
}

export function computeRecoveryFee(amount: number, settings: RecoverySettings): number {
  if (settings.feeType === "percentage") {
    return Math.round(Math.max(0, amount) * (settings.feePct / 100) * 100) / 100;
  }
  return settings.feeAmount;
}

/** Add working days (Mon–Fri) to a date. */
export function addWorkingDays(start: Date, days: number): Date {
  const d = new Date(start.getTime());
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return d;
}

export type RecoveryRequest = {
  id: number;
  user_id: number;
  source: "internal" | "external" | string;
  project_name: string;
  amount: number;
  loss_date: string;
  description: string;
  evidence: string;
  status: string;
  fee_amount: number;
  payment_ref: string;
  admin_note: string;
  started_at: string | null;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  user_name?: string;
  user_email?: string;
};

export const RECOVERY_STATUS_LABEL: Record<string, string> = {
  pending_review: "Pending review",
  awaiting_fee: "Awaiting data-mining fee",
  fee_paid: "Fee payment under confirmation",
  processing: "Cloud data mining in progress",
  completed: "Recovery completed",
  declined: "Declined",
};

export type RecoveryStage = {
  title: string;
  description: string;
  state: "done" | "current" | "upcoming" | "failed";
  at?: string | null;
};

export function buildRecoveryProgress(req: RecoveryRequest, now = Date.now()): {
  percent: number;
  label: string;
  stages: RecoveryStage[];
  dueAt: string | null;
  daysTotal: number;
  daysLeft: number;
} {
  const daysTotal = req.source === "internal" ? 3 : 5;
  const created = new Date(req.created_at).getTime();
  const started = req.started_at ? new Date(req.started_at).getTime() : null;
  const due = req.due_at ? new Date(req.due_at).getTime() : null;

  if (req.status === "declined") {
    return {
      percent: 0,
      label: "Request declined",
      daysTotal,
      daysLeft: 0,
      dueAt: req.due_at,
      stages: [
        { title: "Request received", description: "Your fund recovery request was submitted securely.", state: "done", at: req.created_at },
        { title: "Compliance review", description: req.admin_note || "The request did not meet the recovery terms.", state: "failed", at: req.updated_at },
      ],
    };
  }

  if (req.status === "completed") {
    return {
      percent: 100,
      label: "Recovery completed",
      daysTotal,
      daysLeft: 0,
      dueAt: req.due_at,
      stages: [
        { title: "Request received", description: "Your fund recovery request was submitted securely.", state: "done", at: req.created_at },
        { title: "Review approved", description: "Our team reviewed and approved your request.", state: "done", at: req.started_at },
        { title: "Cloud data mining", description: "On-chain and ledger tracing completed across wallet clusters.", state: "done", at: req.completed_at },
        { title: "Recovery settlement", description: "Recovered assets were settled and credited to your account.", state: "done", at: req.completed_at },
      ],
    };
  }

  if (req.status === "pending_review") {
    return {
      percent: 10,
      label: "Waiting for review",
      daysTotal,
      daysLeft: daysTotal,
      dueAt: null,
      stages: [
        { title: "Request received", description: "Your fund recovery request was submitted securely.", state: "done", at: req.created_at },
        { title: "Compliance review", description: "Our recovery desk is reviewing the details of your case.", state: "current" },
        { title: "Data-mining fee", description: "Once approved, the fee and wallet address will appear here.", state: "upcoming" },
        { title: "Cloud data mining", description: "Tracing begins after the fee is confirmed.", state: "upcoming" },
        { title: "Recovery settlement", description: "Recovered assets are settled to your balance.", state: "upcoming" },
      ],
    };
  }

  if (req.status === "awaiting_fee" || req.status === "fee_paid") {
    const paid = req.status === "fee_paid";
    return {
      percent: paid ? 35 : 25,
      label: paid ? "Fee payment under confirmation" : "Awaiting data-mining fee",
      daysTotal,
      daysLeft: daysTotal,
      dueAt: null,
      stages: [
        { title: "Request received", description: "Your fund recovery request was submitted securely.", state: "done", at: req.created_at },
        { title: "Review approved", description: "Your request was approved. Pay the data-mining fee to begin tracing.", state: "done", at: req.updated_at },
        { title: "Data-mining fee", description: paid ? "Your payment reference was received and is being confirmed by our team." : `Send ${req.fee_amount ? `$${req.fee_amount.toFixed(2)}` : "the fee"} and submit the payment reference below.`, state: paid ? "done" : "current" },
        { title: "Cloud data mining", description: "Tracing begins as soon as the fee is confirmed.", state: "upcoming" },
        { title: "Recovery settlement", description: "Recovered assets are settled to your balance.", state: "upcoming" },
      ],
    };
  }

  // processing
  const startMs = started ?? now;
  const dueMs = due ?? addWorkingDays(new Date(startMs), daysTotal).getTime();
  const span = Math.max(1, dueMs - startMs);
  const elapsed = Math.max(0, Math.min(span, now - startMs));
  const ratio = elapsed / span;
  const percent = Math.min(96, Math.round(25 + ratio * 71));
  const daysLeft = Math.max(0, Math.ceil((dueMs - now) / 86_400_000));

  const stageDefs = [
    { title: "Cloud data mining initiated", description: "Nodes are scanning ledgers for your reported transaction hashes." },
    { title: "Wallet cluster analysis", description: "Related addresses are grouped and scored for ownership." },
    { title: "Asset mapping", description: "Recoverable balances are mapped against exchange and bridge endpoints." },
    { title: "Recovery settlement", description: "Recovered assets are released to your account." },
  ];
  const thresholds = [0, 0.28, 0.55, 0.82];
  const stamps = thresholds.map((t) => new Date(startMs + t * span).toISOString());
  const stages: RecoveryStage[] = [
    { title: "Request received", description: "Your fund recovery request was submitted securely.", state: "done", at: req.created_at },
    { title: "Review approved", description: "Fee confirmed. Cloud data mining started.", state: "done", at: req.started_at },
    ...stageDefs.map((d, i) => {
      const nextThreshold = thresholds[i + 1] ?? 1.05;
      const state: RecoveryStage["state"] = ratio >= nextThreshold ? "done" : ratio >= thresholds[i] ? "current" : "upcoming";
      return { ...d, state, at: state === "upcoming" ? null : stamps[i] };
    }),
  ];
  return {
    percent,
    label: "Cloud data mining in progress",
    daysTotal,
    daysLeft,
    dueAt: new Date(dueMs).toISOString(),
    stages,
  };
}

export async function getRecoveryRequests(userId?: number): Promise<RecoveryRequest[]> {
  const res = userId
    ? await sql<RecoveryRequest>(
        `SELECT id, user_id, source, project_name, amount::float8 AS amount, loss_date, description, evidence,
                status, fee_amount::float8 AS fee_amount, payment_ref, admin_note, started_at, due_at, completed_at,
                created_at, updated_at
         FROM fund_recovery_requests WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId],
      )
    : await sql<RecoveryRequest>(
        `SELECT r.id, r.user_id, r.source, r.project_name, r.amount::float8 AS amount, r.loss_date, r.description,
                r.evidence, r.status, r.fee_amount::float8 AS fee_amount, r.payment_ref, r.admin_note, r.started_at,
                r.due_at, r.completed_at, r.created_at, r.updated_at, u.name AS user_name, u.email AS user_email
         FROM fund_recovery_requests r JOIN users u ON u.id = r.user_id
         ORDER BY (r.status IN ('pending_review','awaiting_fee','processing')) DESC, r.created_at DESC LIMIT 200`,
      );
  return res.rows;
}
