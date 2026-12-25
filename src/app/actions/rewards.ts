"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { settleBonusRewards, syncReferralLevel } from "@/lib/bonuses";
import { activatePlan } from "@/lib/plans";
import { kycBlockMessage } from "@/lib/kyc";

export type ActionState = { error?: string; success?: string };

export async function activatePlanAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const kycMsg = await kycBlockMessage(user, "plans");
  if (kycMsg) return { error: kycMsg };
  const planId = Number(formData.get("plan_id"));
  const amount = Number(formData.get("amount"));
  const res = await activatePlan(user.id, planId, amount);
  if (!res.ok) return { error: res.error || "Could not activate plan." };
  revalidatePath("/app");
  revalidatePath("/app/plans");
  revalidatePath("/app/bonuses");
  revalidatePath("/app/referrals");
  return { success: `${res.plan?.name ?? "Plan"} activated successfully.` };
}

export async function settleBonusesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const rawIds = String(formData.get("reward_ids") || "").trim();
  const scope = String(formData.get("scope") || "all");
  let ids: number[] | undefined;
  if (rawIds) {
    ids = rawIds.split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
  } else if (scope === "referral") {
    const { sql } = await import("@/lib/db");
    const res = await sql<{ id: number }>(
      "SELECT id FROM bonus_rewards WHERE user_id = $1 AND status = 'available' AND category = 'referral'",
      [user.id],
    );
    ids = res.rows.map((r) => r.id);
    if (ids.length === 0) return { error: "No referral earnings available to transfer." };
  }
  try {
    const result = await settleBonusRewards(user.id, ids);
    revalidatePath("/app");
    revalidatePath("/app/bonuses");
    revalidatePath("/app/referrals");
    revalidatePath("/app/transactions");
    return { success: `$${result.amount.toFixed(2)} transferred to your available balance.` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not transfer bonus." };
  }
}

/** Plain form action for server-rendered bonus / referral transfer buttons. */
export async function settleBonusesFormAction(formData: FormData): Promise<void> {
  await settleBonusesAction({}, formData);
}

export async function syncReferralLevelAction(): Promise<void> {
  const user = await requireUser();
  await syncReferralLevel(user.id);
  const { syncTaskUnlocks } = await import("@/lib/loyalty");
  await syncTaskUnlocks(user.id).catch(() => {});
  revalidatePath("/app/referrals");
  revalidatePath("/app/plans");
  revalidatePath("/app/bonuses");
  revalidatePath("/app");
}
