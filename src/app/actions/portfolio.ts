"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getControls } from "@/lib/controls";
import { kycBlockMessage } from "@/lib/kyc";
import {
  activateTradeAccount,
  adminEndTrade,
  adminReactivateTrade,
  adminSuspendTrade,
  openPortfolioTrade,
  setUserTradingBlocked,
  settleDueTrades,
  type TradeTypeId,
} from "@/lib/portfolio";
import { notifyUser } from "@/lib/notify";

export type ActionState = { error?: string; success?: string };

export async function activateTradeAccountAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const tradeType = String(formData.get("trade_type") || "") as TradeTypeId;
  if (!["forex", "margin", "futures"].includes(tradeType)) return { error: "Choose a valid trade type." };
  const controls = await getControls();
  if (controls.maintenance_mode) return { error: "The platform is under maintenance." };
  const blocked = await kycBlockMessage(user, "portfolio");
  if (blocked) return { error: blocked };
  const result = await activateTradeAccount(user.id, tradeType);
  if (!result.ok) return { error: result.error };
  revalidatePath("/app/portfolio");
  revalidatePath(`/app/portfolio/${tradeType}`);
  return { success: "Trade account activated. You can start trading now." };
}

export async function openPortfolioTradeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (controls.maintenance_mode || !controls.trading_enabled) {
    return { error: "Trading is temporarily paused. Please try again later." };
  }
  const blocked = await kycBlockMessage(user, "portfolio");
  if (blocked) return { error: blocked };

  const tradeType = String(formData.get("trade_type") || "") as TradeTypeId;
  const symbol = String(formData.get("symbol") || "").trim();
  const side = String(formData.get("side") || "long") === "short" ? "short" : "long";
  const amount = Number(formData.get("amount"));
  const duration = Number(formData.get("duration"));
  if (!symbol) return { error: "Select a market." };

  const result = await openPortfolioTrade(user.id, {
    tradeType,
    symbol,
    side,
    amount,
    durationMinutes: duration,
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/app/portfolio");
  revalidatePath(`/app/portfolio/${tradeType}`);
  revalidatePath("/app");
  return { success: `Trade opened on ${symbol}. It will settle automatically when the timer ends.` };
}

export async function syncPortfolioTradesAction(): Promise<void> {
  await requireUser();
  await settleDueTrades().catch(() => {});
  revalidatePath("/app/portfolio");
}

export async function adminSuspendTradeAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 200);
  if (!Number.isFinite(id)) return;
  await adminSuspendTrade(id, note);
  revalidatePath("/admin/trade-portfolio");
  revalidatePath("/app/portfolio");
}

export async function adminReactivateTradeAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await adminReactivateTrade(id);
  revalidatePath("/admin/trade-portfolio");
  revalidatePath("/app/portfolio");
}

export async function adminEndTradeAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 200);
  if (!Number.isFinite(id)) return;
  await adminEndTrade(id, note);
  revalidatePath("/admin/trade-portfolio");
  revalidatePath("/app/portfolio");
  revalidatePath("/app");
}

export async function toggleTradingBlockedAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = Number(formData.get("user_id"));
  const blocked = String(formData.get("blocked") || "false") === "true";
  if (!Number.isFinite(userId) || userId === admin.id) return;
  await setUserTradingBlocked(userId, blocked);
  await notifyUser(userId, {
    kind: "security",
    title: blocked ? "Trading access paused" : "Trading access restored",
    body: blocked
      ? "An administrator has paused trading on your account. Contact support for more information."
      : "Trading has been restored on your account. You can place trades again.",
    link: "/app/portfolio",
    email: {
      event: "account_status",
      headline: blocked ? "Trading access has been paused." : "Trading access has been restored.",
      details: [{ label: "Trading access", value: blocked ? "Paused" : "Restored" }],
    },
  });
  revalidatePath("/admin/trade-portfolio");
  revalidatePath("/admin/users");
  revalidatePath("/app/portfolio");
}
