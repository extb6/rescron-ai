import { DEPOSIT_METHODS } from "./market";

export type PaymentDirection = "deposit" | "withdrawal";
export type PaymentCategory = "crypto" | "bank" | "bank_transfer";
export type PaymentProcessing = "manual" | "automatic";

export type PaymentMethod = {
  id: number;
  direction: PaymentDirection;
  category: PaymentCategory;
  processing: PaymentProcessing;
  name: string;
  slug: string;
  currency: string;
  network: string;
  details: string;
  instructions: string;
  min_amount: number;
  max_amount: number;
  fee_pct: number;
  icon: string;
  auto_approve: boolean;
  status: boolean;
  sort: number;
  /** PNG data URL of the QR code for crypto wallet addresses (deposit methods). */
  qr?: string;
};

export const CATEGORY_LABELS: Record<PaymentCategory, string> = {
  crypto: "Crypto",
  bank: "Bank withdrawal",
  bank_transfer: "Bank transfer",
};

export function methodDisplayName(
  method: Pick<PaymentMethod, "name" | "network" | "currency"> | undefined,
  slug: string,
): string {
  if (!method) return DEPOSIT_METHODS.find((m) => m.id === slug)?.label ?? slug.replace(/_/g, " ");
  return method.network && !method.name.includes(method.network)
    ? `${method.name} · ${method.network}`
    : method.name;
}
