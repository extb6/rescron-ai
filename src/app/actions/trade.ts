"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getInstrument } from "@/lib/instruments";
import { getControls } from "@/lib/controls";
import { notifyUser } from "@/lib/notify";
import { getSettings, numSetting } from "@/lib/settings";
import { closePosition, markPrice, MIN_MARGIN } from "@/lib/trade";
import { maxLeverageFor, productForCategory } from "@/lib/products";
import { kycBlockMessage } from "@/lib/kyc";
import { money } from "@/lib/format";

export type TradeState = { error?: string; success?: string; positionId?: number };

export async function openTradeAction(_prev: TradeState, formData: FormData): Promise<TradeState> {
  const user = await requireUser();
  const controls = await getControls();
  if (controls.maintenance_mode || !controls.trading_enabled) return { error: "Trading is temporarily paused. Please try again later." };
  const kycMsg = await kycBlockMessage(user, "trading");
  if (kycMsg) return { error: kycMsg };
  const symbol = String(formData.get("symbol") || "");
  const side = String(formData.get("side") || "long") as "long" | "short";
  const leverage = Number(formData.get("leverage"));
  const margin = Number(formData.get("margin"));

  const inst = getInstrument(symbol);
  if (!inst) return { error: "Unknown market." };
  if (side !== "long" && side !== "short") return { error: "Choose long or short." };

  const settings = await getSettings();
  const feePct = numSetting(settings, "trade_fee_pct", 0.05);
  const minMargin = numSetting(settings, "trade_min_margin", MIN_MARGIN);
  const maxLev = maxLeverageFor(inst.category, inst.maxLeverage);

  if (!Number.isFinite(leverage) || leverage < 1 || leverage > maxLev) {
    return { error: `Leverage must be between 1x and ${maxLev}x for ${inst.category}.` };
  }
  if (!Number.isFinite(margin) || margin < minMargin) {
    return { error: `Minimum margin per position is $${minMargin}.` };
  }
  if (margin > 1_000_000) return { error: "Margin exceeds the single-order limit." };

  // Respect the admin market registry: disabled instruments cannot be traded.
  try {
    const reg = await sql<{ enabled: boolean }>("SELECT enabled FROM instruments WHERE symbol = $1", [symbol]);
    if (reg.rows[0] && reg.rows[0].enabled === false) {
      return { error: `${inst.symbol} is temporarily closed for trading.` };
    }
  } catch {
    /* registry unavailable — fall through */
  }

  const price = markPrice(symbol);
  if (!price || price <= 0) return { error: "No price available for this market." };

  const notional = margin * leverage;
  const qty = notional / price;
  const fee = Math.round(notional * (feePct / 100) * 100) / 100;
  const total = margin + fee;

  try {
    const id = await withTransaction(async (client) => {
      const res = await client.query<{ balance: string }>(
        "SELECT balance FROM users WHERE id = $1 FOR UPDATE",
        [user.id],
      );
      const balance = Number(res.rows[0]?.balance ?? 0);
      if (balance < total) {
        throw new Error(
          `Insufficient balance. Need $${total.toFixed(2)} (margin $${margin.toFixed(2)} + fee $${fee.toFixed(2)}).`,
        );
      }
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [total.toFixed(2), user.id]);
      const inserted = await client.query<{ id: number }>(
        `INSERT INTO positions (user_id, symbol, name, category, side, product, leverage, qty, entry_price, margin, fee)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
        [
          user.id,
          inst.symbol,
          inst.name,
          inst.category,
          side,
          productForCategory(inst.category),
          leverage,
          qty.toFixed(8),
          price.toFixed(8),
          margin.toFixed(2),
          fee.toFixed(2),
        ],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1,'debit',$2,$3)`,
        [
          user.id,
          total.toFixed(2),
          `Open ${side.toUpperCase()} ${inst.symbol} · ${leverage}x · margin $${margin.toFixed(2)}`,
        ],
      );
      return inserted.rows[0].id;
    });

    await notifyUser(user.id, {
      kind: "trade",
      title: `${side.toUpperCase()} ${inst.symbol} opened`,
      body: `${leverage}x · margin $${margin.toFixed(2)} · notional $${notional.toFixed(2)} · fee $${fee.toFixed(2)}.`,
      link: "/app/trade",
      email: {
        event: "position_opened",
        headline: `${side.toUpperCase()} ${inst.symbol} position is live.`,
        details: [
          { label: "Market", value: `${inst.symbol} · ${inst.name}` },
          { label: "Direction", value: side.toUpperCase() },
          { label: "Entry price", value: `$${price.toLocaleString("en-US", { maximumFractionDigits: inst.decimals, minimumFractionDigits: inst.decimals })}` },
          { label: "Leverage", value: `${leverage}x` },
          { label: "Margin", value: money(margin) },
          { label: "Notional", value: money(notional) },
          { label: "Fee", value: money(fee) },
        ],
      },
    });
    revalidatePath("/app/trade");
    revalidatePath("/app/portfolio");
    revalidatePath("/app");
    return {
      success: `Opened ${side.toUpperCase()} ${inst.symbol} at $${price.toLocaleString("en-US", {
        maximumFractionDigits: inst.decimals,
        minimumFractionDigits: inst.decimals,
      })} with ${leverage}x leverage.`,
      positionId: id,
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not open position." };
  }
}

export async function closeTradeAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await closePosition(id, { userId: user.id });
  revalidatePath("/app/trade");
  revalidatePath("/app/portfolio");
  revalidatePath("/app");
}

export async function closeAllTradesAction(): Promise<void> {
  const user = await requireUser();
  const res = await sql<{ id: number }>(
    "SELECT id FROM positions WHERE user_id = $1 AND status = 'open'",
    [user.id],
  );
  for (const row of res.rows) {
    await closePosition(row.id, { userId: user.id });
  }
  revalidatePath("/app/trade");
  revalidatePath("/app/portfolio");
  revalidatePath("/app");
}
