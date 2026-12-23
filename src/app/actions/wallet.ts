"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { DEPOSIT_METHODS, methodAddress, methodLabel } from "@/lib/market";
import { getSettings, numSetting } from "@/lib/settings";
import { money } from "@/lib/format";
import { getControls } from "@/lib/controls";
import { notifyAdmins, notifyUser } from "@/lib/notify";

export type ActionState = { error?: string; success?: string };

function ref(prefix: string): string {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function createDepositAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.deposits_enabled) return { error: "Deposits are temporarily paused. Please try again later." };
  const method = String(formData.get("method") || "");
  const amount = Number(formData.get("amount"));
  if (!DEPOSIT_METHODS.some((m) => m.id === method)) return { error: "Choose a valid payment method." };
  const settings = await getSettings();
  const minDeposit = numSetting(settings, "deposit_min", 10);
  const feePct = numSetting(settings, "deposit_fee_pct", 1);
  if (!Number.isFinite(amount) || amount < minDeposit) return { error: `Minimum deposit is $${minDeposit}.` };
  if (amount > 100000) return { error: "Maximum single deposit is $100,000." };

  const fee = Math.round(amount * (feePct / 100) * 100) / 100;
  const reference = ref("DEP");
  await sql(
    `INSERT INTO deposits (user_id, ref, method, amount, fee, status, address)
     VALUES ($1,$2,$3,$4,$5,'pending',$6)`,
    [user.id, reference, method, amount.toFixed(2), fee.toFixed(2), methodAddress(method)],
  );
  await notifyUser(user.id, {
    kind: "wallet",
    title: "Deposit submitted",
    body: `${money(amount)} via ${methodLabel(method)} (${reference}) is awaiting blockchain confirmation.`,
    link: "/app/deposits",
  });
  await notifyAdmins({
    kind: "wallet",
    title: "New deposit awaiting review",
    body: `${user.name} (${user.email}) submitted ${money(amount)} via ${methodLabel(method)} — ${reference}.`,
    link: "/admin",
  });
  revalidatePath("/app/deposits");
  revalidatePath("/app");
  return {
    success: `Deposit ${reference} created for ${methodLabel(method)}. Send exactly $${amount.toFixed(2)} to the address shown, then wait for confirmation.`,
  };
}

export async function createWithdrawalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.withdrawals_enabled) return { error: "Withdrawals are temporarily paused. Please try again later." };
  const method = String(formData.get("method") || "");
  const address = String(formData.get("address") || "").trim();
  const amount = Number(formData.get("amount"));
  if (!DEPOSIT_METHODS.some((m) => m.id === method)) return { error: "Choose a valid withdrawal method." };
  if (address.length < 12) return { error: "Enter a valid wallet address." };
  const settings = await getSettings();
  const minWithdraw = numSetting(settings, "withdraw_min", 20);
  const feePct = numSetting(settings, "withdraw_fee_pct", 1);
  if (!Number.isFinite(amount) || amount < minWithdraw) return { error: `Minimum withdrawal is $${minWithdraw}.` };

  const fee = Math.round(amount * (feePct / 100) * 100) / 100;
  const total = amount + fee;
  try {
    await withTransaction(async (client) => {
      const res = await client.query<{ balance: string }>("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [user.id]);
      const balance = Number(res.rows[0].balance);
      if (balance < total) throw new Error(`Insufficient balance. You need $${total.toFixed(2)} including the ${feePct}% fee.`);
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [total.toFixed(2), user.id]);
      await client.query(
        `INSERT INTO withdrawals (user_id, ref, method, address, amount, fee, status)
         VALUES ($1,$2,$3,$4,$5,$6,'pending')`,
        [user.id, ref("WDR"), method, address, amount.toFixed(2), fee.toFixed(2)],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1,'debit',$2,$3)`,
        [user.id, total.toFixed(2), `Withdrawal request — ${methodLabel(method)}`],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Withdrawal failed." };
  }
  await notifyUser(user.id, {
    kind: "wallet",
    title: "Withdrawal requested",
    body: `${money(amount)} via ${methodLabel(method)} is pending review. Network fee ${money(fee)}.`,
    link: "/app/withdrawals",
  });
  await notifyAdmins({
    kind: "wallet",
    title: "New withdrawal awaiting review",
    body: `${user.name} (${user.email}) requested ${money(amount)} via ${methodLabel(method)}.`,
    link: "/admin",
  });
  revalidatePath("/app/withdrawals");
  revalidatePath("/app");
  return { success: "Withdrawal request submitted. It will be processed after review." };
}

export async function transferAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const recipientRaw = String(formData.get("recipient") || "").trim().toLowerCase();
  const amount = Number(formData.get("amount"));
  if (!recipientRaw) return { error: "Enter a recipient username or email." };
  if (!Number.isFinite(amount) || amount < 10) return { error: "Minimum transfer is $10." };

  const settings = await getSettings();
  const feePct = numSetting(settings, "transfer_fee_pct", 1);
  const fee = Math.round(amount * (feePct / 100) * 100) / 100;
  const recipientRef: { value: { id: number; username: string } | null } = { value: null };
  try {
    await withTransaction(async (client) => {
      const recipientRes = await client.query<{ id: number; username: string }>(
        "SELECT id, username FROM users WHERE username = $1 OR email = $1",
        [recipientRaw],
      );
      const recipient = recipientRes.rows[0];
      if (!recipient) throw new Error("Recipient not found.");
      if (recipient.id === user.id) throw new Error("You cannot transfer to yourself.");
      recipientRef.value = recipient;

      const senderRes = await client.query<{ balance: string }>(
        "SELECT balance FROM users WHERE id = $1 FOR UPDATE",
        [user.id],
      );
      if (Number(senderRes.rows[0].balance) < amount + fee) {
        throw new Error("Insufficient balance for this transfer.");
      }

      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [(amount + fee).toFixed(2), user.id]);
      await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [amount.toFixed(2), recipient.id]);
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1,'debit',$2,$3), ($4,'credit',$5,$6)`,
        [
          user.id,
          (amount + fee).toFixed(2),
          `Transfer to @${recipient.username}`,
          recipient.id,
          amount.toFixed(2),
          `Transfer from @${user.username}`,
        ],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Transfer failed." };
  }
  if (recipientRef.value) {
    await notifyUser(recipientRef.value.id, {
      kind: "wallet",
      title: `You received ${money(amount)}`,
      body: `@${user.username} sent you ${money(amount)}. Funds are available in your balance.`,
      link: "/app/transactions",
    });
  }
  revalidatePath("/app/transfers");
  revalidatePath("/app");
  return { success: "Transfer completed." };
}
