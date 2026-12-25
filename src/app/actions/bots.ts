"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getControls } from "@/lib/controls";
import { notifyUser } from "@/lib/notify";
import { applyBonusRules, syncReferralLevel, unlockReferralLevel } from "@/lib/bonuses";
import { money } from "@/lib/format";
import { kycBlockMessage } from "@/lib/kyc";

export type ActionState = { error?: string; success?: string };

export async function activateBotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.bots_enabled) return { error: "SpotGride Bots are temporarily paused. Please try again later." };
  const kycMsg = await kycBlockMessage(user, "bots");
  if (kycMsg) return { error: kycMsg };
  const botId = Number(formData.get("bot_id"));
  const capital = Number(formData.get("capital"));
  if (!Number.isFinite(botId) || !Number.isFinite(capital) || capital <= 0) {
    return { error: "Enter a valid capital amount." };
  }

  let botUnlockLevel = 0;
  try {
    await withTransaction(async (client) => {
      const botRes = await client.query<{
        id: number;
        name: string;
        min: string;
        max: string;
        duration: number;
        duration_type: string;
        status: boolean;
        unlock_level: number;
      }>("SELECT id, name, min, max, duration, duration_type, status, unlock_level FROM bots WHERE id = $1 FOR SHARE", [botId]);
      const bot = botRes.rows[0];
      if (!bot || !bot.status) throw new Error("This bot is not available right now.");
      if (capital < Number(bot.min) || capital > Number(bot.max)) {
        throw new Error(`Capital must be between ${money(Number(bot.min))} and ${money(Number(bot.max))}.`);
      }
      botUnlockLevel = bot.unlock_level;

      const userRes = await client.query<{ balance: string }>(
        "SELECT balance FROM users WHERE id = $1 FOR UPDATE",
        [user.id],
      );
      const balance = Number(userRes.rows[0].balance);
      if (balance < capital) throw new Error("Insufficient balance. Deposit funds first.");

      const expiresAt = new Date(Date.now() + bot.duration * 86_400_000);
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [capital.toFixed(2), user.id]);
      await client.query(
        `INSERT INTO bot_activations (user_id, bot_id, capital, balance, profit, expires_at, status, last_accrued_at)
         VALUES ($1,$2,$3,$3,0,$4,'active',NOW())`,
        [user.id, bot.id, capital.toFixed(2), expiresAt.toISOString()],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1,'debit',$2,$3)`,
        [user.id, capital.toFixed(2), `Bot [${bot.name}] activation`],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not activate bot." };
  }

  const botName = await sql<{ name: string }>("SELECT name FROM bots WHERE id = $1", [botId]);
  const name = botName.rows[0]?.name ?? "SpotGride Bot";
  await notifyUser(user.id, {
    kind: "bot",
    title: `${name} activated`,
    body: `${money(capital)} is now working for you. Daily profits accrue automatically every 24 hours.`,
    link: "/app/bots",
    email: {
      event: "bot_activated",
      headline: `${name} is live.`,
      details: [
        { label: "Portfolio", value: name },
        { label: "Capital", value: money(capital) },
      ],
    },
  });
  await applyBonusRules({
    userId: user.id,
    featureSlug: "ai-bots",
    triggerEvent: "bot_activation",
    baseAmount: capital,
    reference: `BOT-${botId}`,
  });
  if (botUnlockLevel > 0) {
    await unlockReferralLevel(user.id, botUnlockLevel, "bot").catch(() => {});
  }
  await syncReferralLevel(user.id).catch(() => {});
  revalidatePath("/app");
  revalidatePath("/app/bots");
  return { success: "Bot activated successfully. Daily profits start accruing now." };
}

export async function syncProfitsAction(): Promise<void> {
  const user = await requireUser();
  const { accrueUser } = await import("@/lib/profit");
  await accrueUser(user.id);
  await syncReferralLevel(user.id).catch(() => {});
  revalidatePath("/app");
  revalidatePath("/app/bots");
  revalidatePath("/app/plans");
}
