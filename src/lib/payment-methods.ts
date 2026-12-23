import { sql } from "./db";
import { DEPOSIT_METHODS } from "./market";

export * from "./payment-method-types";
import { methodDisplayName, type PaymentCategory, type PaymentDirection, type PaymentMethod, type PaymentProcessing } from "./payment-method-types";

export const DEFAULT_DEPOSIT_METHODS = DEPOSIT_METHODS.map((m, i) => ({
  direction: "deposit" as const,
  category: "crypto" as const,
  processing: "manual" as const,
  name: m.label,
  slug: m.id,
  currency: m.label.split(" ")[0],
  network: m.network,
  details: m.address,
  instructions: `Send the exact amount over ${m.network}. Credits are applied after review.`,
  min_amount: 10,
  max_amount: 100000,
  fee_pct: 0,
  icon: m.icon,
  auto_approve: false,
  sort: i,
}));

export const DEFAULT_WITHDRAWAL_METHODS = DEPOSIT_METHODS.map((m, i) => ({
  direction: "withdrawal" as const,
  category: "crypto" as const,
  processing: "manual" as const,
  name: m.label,
  slug: m.id,
  currency: m.label.split(" ")[0],
  network: m.network,
  details: m.address,
  instructions: `Payouts are sent over ${m.network} after review.`,
  min_amount: 20,
  max_amount: 100000,
  fee_pct: 0,
  icon: m.icon,
  auto_approve: false,
  sort: i,
}));

/** Active payment methods for a direction, ordered for display. */
export async function getPaymentMethods(direction: PaymentDirection, includeInactive = false): Promise<PaymentMethod[]> {
  try {
    const res = await sql<PaymentMethod>(
      `SELECT id, direction, category, processing, name, slug, currency, network, details, instructions,
              min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
              fee_pct::float8 AS fee_pct, icon, auto_approve, status, sort
       FROM payment_methods
       WHERE direction = $1 ${includeInactive ? "" : "AND status = TRUE"}
       ORDER BY sort ASC, id ASC`,
      [direction],
    );
    if (res.rows.length > 0) return res.rows;
  } catch {
    /* fall through to defaults */
  }
  const defaults = direction === "deposit" ? DEFAULT_DEPOSIT_METHODS : DEFAULT_WITHDRAWAL_METHODS;
  return defaults.map((m, i) => ({
    ...m,
    id: i + 1,
    min_amount: m.min_amount,
    max_amount: m.max_amount,
    fee_pct: m.fee_pct,
    status: true,
  }));
}

export async function getPaymentMethod(direction: PaymentDirection, slug: string): Promise<PaymentMethod | undefined> {
  const list = await getPaymentMethods(direction, false);
  return list.find((m) => m.slug === slug);
}

export async function paymentMethodLabel(direction: PaymentDirection, slug: string): Promise<string> {
  const method = await getPaymentMethod(direction, slug);
  return methodDisplayName(method, slug);
}

export async function paymentMethodDetails(direction: PaymentDirection, slug: string): Promise<string> {
  const method = await getPaymentMethod(direction, slug);
  if (method?.details) return method.details;
  return DEPOSIT_METHODS.find((m) => m.id === slug)?.address ?? "0x8Ba1f109551bD432803012645Ac136ddd64DBA72";
}

export function slugifyMethod(name: string, direction: PaymentDirection): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  const unique = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${direction === "deposit" ? "DEP" : "WDR"}_${base || "METHOD"}_${unique}`;
}
