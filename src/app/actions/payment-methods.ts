"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { slugifyMethod, type PaymentCategory, type PaymentDirection, type PaymentProcessing } from "@/lib/payment-methods";

export type ActionState = { error?: string; success?: string };

const DEFAULT_ICON = "/brand/vornex-mark.png";

function validIcon(value: string): string {
  const v = value.trim();
  if (!v) return DEFAULT_ICON;
  // Short currency symbols and emoji (e.g. ₮, ₿, Ξ, 🏦)
  if (v.length <= 8 && !v.startsWith("/") && !v.startsWith("data:")) return v;
  if (v.startsWith("/brand/") || v.startsWith("/uploads/")) return v;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 3_000_000) return v;
  return DEFAULT_ICON;
}

function validDirection(v: string): v is PaymentDirection {
  return v === "deposit" || v === "withdrawal";
}

function validCategory(v: string): v is PaymentCategory {
  return v === "crypto" || v === "bank" || v === "bank_transfer";
}

function validProcessing(v: string): v is PaymentProcessing {
  return v === "manual" || v === "automatic";
}

export async function savePaymentMethodAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const direction = String(formData.get("direction") || "");
  const category = String(formData.get("category") || "");
  const processing = String(formData.get("processing") || "");
  const name = String(formData.get("name") || "").trim().slice(0, 80);
  const currency = String(formData.get("currency") || "USD").trim().slice(0, 20);
  const network = String(formData.get("network") || "").trim().slice(0, 60);
  const details = String(formData.get("details") || "").trim().slice(0, 1000);
  const instructions = String(formData.get("instructions") || "").trim().slice(0, 500);
  const icon = String(formData.get("icon") || "").trim().slice(0, 3_000_000);
  const minAmount = Number(formData.get("min_amount") ?? 10);
  const maxAmount = Number(formData.get("max_amount") ?? 100000);
  const feePct = Number(formData.get("fee_pct") ?? 0);
  const autoApprove = formData.get("auto_approve") === "true";
  const status = formData.get("status") !== "false";

  if (!validDirection(direction)) return { error: "Choose a valid direction." };
  if (!validCategory(category)) return { error: "Choose a valid method category." };
  if (!validProcessing(processing)) return { error: "Choose a valid processing type." };
  if (name.length < 2) return { error: "Enter a display name for this method." };
  if (details.length < 4) {
    return { error: direction === "deposit" ? "Enter the deposit address or bank details." : "Enter the payout destination or bank details." };
  }
  if (!Number.isFinite(minAmount) || !Number.isFinite(maxAmount) || !Number.isFinite(feePct)) {
    return { error: "Amounts and fee must be valid numbers." };
  }
  if (minAmount < 1 || maxAmount < minAmount || feePct < 0 || feePct > 25) {
    return { error: "Check min/max amounts (max ≥ min ≥ $1) and fee (0–25%)." };
  }

  const sortRes = await sql<{ sort: number }>("SELECT COALESCE(MAX(sort), -1)::int AS sort FROM payment_methods WHERE direction = $1", [direction]);
  const nextSort = (sortRes.rows[0]?.sort ?? -1) + 1;

  try {
    if (id > 0) {
      const existing = await sql<{ slug: string; direction: PaymentDirection; sort: number }>(
        "SELECT slug, direction, sort FROM payment_methods WHERE id = $1",
        [id],
      );
      const row = existing.rows[0];
      if (!row || row.direction !== direction) return { error: "Payment method not found." };
      await sql(
        `UPDATE payment_methods
         SET category = $1, processing = $2, name = $3, currency = $4, network = $5, details = $6,
             instructions = $7, min_amount = $8, max_amount = $9, fee_pct = $10, icon = $11,
             auto_approve = $12, status = $13, updated_at = NOW()
         WHERE id = $14`,
        [
          category, processing, name, currency, network, details, instructions,
          minAmount.toFixed(2), maxAmount.toFixed(2), feePct.toFixed(2), validIcon(icon),
          processing === "automatic" && autoApprove, status, id,
        ],
      );
    } else {
      const slug = slugifyMethod(name, direction);
      await sql(
        `INSERT INTO payment_methods
           (direction, category, processing, name, slug, currency, network, details, instructions,
            min_amount, max_amount, fee_pct, icon, auto_approve, status, sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [
          direction, category, processing, name, slug, currency, network, details, instructions,
          minAmount.toFixed(2), maxAmount.toFixed(2), feePct.toFixed(2), validIcon(icon),
          processing === "automatic" && autoApprove, status, nextSort,
        ],
      );
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not save this payment method." };
  }

  revalidatePath("/admin/deposits");
  revalidatePath("/admin/withdrawals");
  revalidatePath("/app/deposits");
  revalidatePath("/app/withdrawals");
  return { success: id > 0 ? "Payment method updated." : "Payment method created." };
}

export async function togglePaymentMethodAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("UPDATE payment_methods SET status = NOT status, updated_at = NOW() WHERE id = $1", [id]);
  revalidatePath("/admin/deposits");
  revalidatePath("/admin/withdrawals");
  revalidatePath("/app/deposits");
  revalidatePath("/app/withdrawals");
}

export async function deletePaymentMethodAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const res = await sql<{ direction: PaymentDirection; slug: string }>(
    "SELECT direction, slug FROM payment_methods WHERE id = $1",
    [id],
  );
  const row = res.rows[0];
  if (!row) return;
  const table = row.direction === "deposit" ? "deposits" : "withdrawals";
  const used = await sql<{ count: string }>(`SELECT COUNT(*)::text AS count FROM ${table} WHERE method = $1`, [row.slug]);
  if (Number(used.rows[0]?.count ?? 0) > 0) {
    await sql("UPDATE payment_methods SET status = FALSE, updated_at = NOW() WHERE id = $1", [id]);
  } else {
    await sql("DELETE FROM payment_methods WHERE id = $1", [id]);
  }
  revalidatePath("/admin/deposits");
  revalidatePath("/admin/withdrawals");
  revalidatePath("/app/deposits");
  revalidatePath("/app/withdrawals");
}
