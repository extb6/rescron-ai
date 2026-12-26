"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getPaymentMethods, paymentMethodLabel, methodDisplayName } from "@/lib/payment-methods";
import { finalizeDeposit } from "@/lib/deposit-settle";
import { getSettings, numSetting } from "@/lib/settings";
import { money } from "@/lib/format";
import { getControls } from "@/lib/controls";
import { notifyAdmins, notifyUser } from "@/lib/notify";
import { sendAdminEmail } from "@/lib/email";
import { kycBlockMessage } from "@/lib/kyc";

export type ActionState = { error?: string; success?: string };

function ref(prefix: string): string {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function createDepositAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.deposits_enabled) return { error: "Deposits are temporarily paused. Please try again later." };
  { const msg = await kycBlockMessage(user, "deposits"); if (msg) return { error: msg }; }
  const slug = String(formData.get("method") || "").trim();
  const amount = Number(formData.get("amount"));
  const methods = await getPaymentMethods("deposit");
  const method = methods.find((m) => m.slug === slug);
  if (!method) return { error: "Choose a valid deposit method." };
  const settings = await getSettings();
  const minDeposit = Math.max(numSetting(settings, "deposit_min", 10), method.min_amount);
  const maxDeposit = Math.min(method.max_amount, 100000);
  if (!Number.isFinite(amount) || amount < minDeposit) return { error: `Minimum deposit is $${minDeposit.toFixed(2)}.` };
  if (amount > maxDeposit) return { error: `Maximum deposit is $${maxDeposit.toFixed(2)}.` };

  const fee = Math.round(amount * (method.fee_pct / 100) * 100) / 100;
  const label = methodDisplayName(method, slug);
  const details = method.details;
  const reference = ref("DEP");
  const ins = await sql<{ id: number }>(
    `INSERT INTO deposits (user_id, ref, method, amount, fee, status, address)
     VALUES ($1,$2,$3,$4,$5,'pending',$6) RETURNING id`,
    [user.id, reference, slug, amount.toFixed(2), fee.toFixed(2), details],
  );
  const depositId = ins.rows[0].id;

  if (method.processing === "automatic" && method.auto_approve) {
    await finalizeDeposit(depositId, "");
    return {
      success: `${money(amount)} deposit via ${label} (${reference}) was credited to your balance.`,
    };
  }

  await notifyUser(user.id, {
    kind: "wallet",
    title: "Deposit request submitted",
    body: `${money(amount)} via ${label} (${reference}) is awaiting confirmation. You'll be emailed once it is approved.`,
    link: "/app/deposits",
    email: {
      event: "deposit_submitted",
      headline: `${money(amount)} deposit request received.`,
      message: method.instructions || `Send exactly ${money(amount)} using the payment details in your dashboard, then wait for confirmation.`,
      details: [
        { label: "Reference", value: reference },
        { label: "Amount", value: money(amount) },
        { label: "Method", value: label },
        { label: "Network", value: method.network || "—" },
        { label: "Payment address", value: details || "See dashboard" },
      ],
    },
  });
  await notifyAdmins({
    kind: "wallet",
    title: "New deposit awaiting review",
    body: `${user.name} (${user.email}) submitted ${money(amount)} via ${label} — ${reference}.`,
    link: "/admin/deposits",
  });
  // Deposit request goes to the operations inbox; the user is emailed only after approval.
  await sendAdminEmail({
    event: "deposit_request_admin",
    headline: `${money(amount)} deposit request received.`,
    message: `${user.name} (@${user.username}, ${user.email}) submitted a deposit request. Review the transfer details and approve once funds are confirmed.`,
    details: [
      { label: "Reference", value: reference },
      { label: "Member", value: `${user.name} (@${user.username})` },
      { label: "Amount", value: money(amount) },
      { label: "Method", value: label },
      { label: "Deposit details", value: details },
    ],
    ctaHref: "/admin/deposits",
  });
  revalidatePath("/app/deposits");
  revalidatePath("/app");
  return {
    success: `Deposit ${reference} created for ${label}. ${method.instructions || `Send exactly $${amount.toFixed(2)} to the details shown, then wait for confirmation.`}`,
  };
}

export async function cancelDepositAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const res = await sql<{ ref: string; amount: string; method: string }>(
    "UPDATE deposits SET status = 'cancelled' WHERE id = $1 AND user_id = $2 AND status = 'pending' RETURNING ref, amount, method",
    [id, user.id],
  );
  const d = res.rows[0];
  if (d) {
    await notifyUser(user.id, {
      kind: "wallet",
      title: "Deposit cancelled",
      body: `${money(Number(d.amount))} ${await paymentMethodLabel("deposit", d.method)} request ${d.ref} was cancelled.`,
      link: "/app/deposits",
      email: {
        event: "deposit_cancelled",
        details: [
          { label: "Reference", value: d.ref },
          { label: "Amount", value: money(Number(d.amount)) },
          { label: "Method", value: await paymentMethodLabel("deposit", d.method) },
        ],
      },
    });
  }
  revalidatePath("/app/deposits");
  revalidatePath("/admin");
}

export async function createWithdrawalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.withdrawals_enabled) return { error: "Withdrawals are temporarily paused. Please try again later." };
  { const msg = await kycBlockMessage(user, "withdrawals"); if (msg) return { error: msg }; }
  const slug = String(formData.get("method") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const amount = Number(formData.get("amount"));
  const methods = await getPaymentMethods("withdrawal");
  const method = methods.find((m) => m.slug === slug);
  if (!method) return { error: "Choose a valid withdrawal method." };
  if (address.length < 6) return { error: "Enter valid destination details." };
  const settings = await getSettings();
  const minWithdraw = Math.max(numSetting(settings, "withdraw_min", 20), method.min_amount);
  const maxWithdraw = Math.min(method.max_amount, 100000);
  const feePct = numSetting(settings, "withdraw_fee_pct", 1) + method.fee_pct;
  if (!Number.isFinite(amount) || amount < minWithdraw) return { error: `Minimum withdrawal is $${minWithdraw.toFixed(2)}.` };
  if (amount > maxWithdraw) return { error: `Maximum withdrawal is $${maxWithdraw.toFixed(2)}.` };

  const fee = Math.round(amount * (feePct / 100) * 100) / 100;
  const total = amount + fee;
  const label = methodDisplayName(method, slug);
  const instant = method.processing === "automatic" && method.auto_approve;
  const reference = ref("WDR");
  try {
    await withTransaction(async (client) => {
      const res = await client.query<{ balance: string }>("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [user.id]);
      const balance = Number(res.rows[0].balance);
      if (balance < total) throw new Error(`Insufficient balance. You need $${total.toFixed(2)} including the ${feePct}% fee.`);
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [total.toFixed(2), user.id]);
      await client.query(
        `INSERT INTO withdrawals (user_id, ref, method, address, amount, fee, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [user.id, reference, slug, address, amount.toFixed(2), fee.toFixed(2), instant ? "completed" : "pending"],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description)
         VALUES ($1,'debit',$2,$3)`,
        [user.id, total.toFixed(2), `Withdrawal request — ${label}`],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Withdrawal failed." };
  }
  if (instant) {
    await notifyUser(user.id, {
      kind: "wallet",
      title: "Withdrawal approved",
      body: `${money(amount)} via ${label} has been approved and sent to your destination. Fee ${money(fee)}.`,
      link: "/app/withdrawals",
      email: {
        event: "withdrawal_approved",
        headline: `${money(amount)} is on its way.`,
        details: [
          { label: "Amount", value: money(amount) },
          { label: "Fee", value: money(fee) },
          { label: "Method", value: label },
          { label: "Destination", value: address },
        ],
      },
    });
    revalidatePath("/app/withdrawals");
    revalidatePath("/admin/withdrawals");
    revalidatePath("/app");
    return { success: `Withdrawal ${reference} of ${money(amount)} via ${label} was processed.` };
  }
  await notifyUser(user.id, {
    kind: "wallet",
    title: "Withdrawal request submitted",
    body: `${money(amount)} via ${label} is pending review. Network fee ${money(fee)}. You'll be emailed once it is approved.`,
    link: "/app/withdrawals",
    email: {
      event: "withdrawal_submitted",
      headline: `${money(amount)} withdrawal request received.`,
      message: "Your payout is queued for review. The amount is reserved from your available balance while our team processes it.",
      details: [
        { label: "Reference", value: reference },
        { label: "Amount", value: money(amount) },
        { label: "Fee", value: money(fee) },
        { label: "Method", value: label },
        { label: "Destination", value: address },
      ],
    },
  });
  await notifyAdmins({
    kind: "wallet",
    title: "New withdrawal awaiting review",
    body: `${user.name} (${user.email}) requested ${money(amount)} via ${label} — ${reference}.`,
    link: "/admin/withdrawals",
  });
  // Withdrawal confirmation goes to the user only when approved; request goes to operations inbox.
  await sendAdminEmail({
    event: "withdrawal_request_admin",
    headline: `${money(amount)} withdrawal request received.`,
    message: `${user.name} (@${user.username}, ${user.email}) requested a payout. Verify the destination before approving.`,
    details: [
      { label: "Reference", value: reference },
      { label: "Member", value: `${user.name} (@${user.username})` },
      { label: "Amount", value: money(amount) },
      { label: "Fee", value: money(fee) },
      { label: "Method", value: label },
      { label: "Destination", value: address },
    ],
    ctaHref: "/admin/withdrawals",
  });
  revalidatePath("/app/withdrawals");
  revalidatePath("/app");
  return { success: "Withdrawal request submitted. It will be processed after review." };
}

export async function cancelWithdrawalAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const cancelled: { ref: string; amount: number; method: string } | null = await withTransaction(async (client) => {
    const res = await client.query<{ id: number; amount: string; fee: string; ref: string; method: string }>(
      "SELECT id, amount::text, fee::text, ref, method FROM withdrawals WHERE id = $1 AND user_id = $2 AND status = 'pending' FOR UPDATE",
      [id, user.id],
    );
    const w = res.rows[0];
    if (!w) return null;
    const refund = Number(w.amount) + Number(w.fee);
    await client.query("UPDATE withdrawals SET status = 'cancelled' WHERE id = $1", [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [refund.toFixed(2), user.id]);
    await client.query(
      `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)`,
      [user.id, refund.toFixed(2), `Withdrawal cancelled — ${w.ref}`],
    );
    return { ref: w.ref, amount: refund, method: w.method };
  });
  if (cancelled) {
    await notifyUser(user.id, {
      kind: "wallet",
      title: "Withdrawal cancelled",
      body: `${money(cancelled.amount)} was restored to your available balance after you cancelled ${cancelled.ref}.`,
      link: "/app/withdrawals",
      email: {
        event: "withdrawal_cancelled",
        details: [
          { label: "Reference", value: cancelled.ref },
          { label: "Amount returned", value: money(cancelled.amount) },
          { label: "Method", value: await paymentMethodLabel("withdrawal", cancelled.method) },
        ],
      },
    });
  }
  revalidatePath("/app/withdrawals");
  revalidatePath("/admin");
}

export async function transferAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.transfers_enabled) return { error: "Internal transfers are temporarily paused." };
  { const msg = await kycBlockMessage(user, "transfers"); if (msg) return { error: msg }; }
  const recipientRaw = String(formData.get("recipient") || "").trim().toLowerCase();
  const amount = Number(formData.get("amount"));
  const note = String(formData.get("note") || "").trim().slice(0, 120);
  if (!recipientRaw) return { error: "Enter a recipient username or email." };

  const settings = await getSettings();
  const min = numSetting(settings, "transfer_min", 10);
  const max = numSetting(settings, "transfer_max", 10000);
  const dailyLimit = numSetting(settings, "transfer_daily_limit", 50000);
  const feePct = numSetting(settings, "transfer_fee_pct", 1);
  const feeFixed = numSetting(settings, "transfer_fee_fixed", 0);
  if (!Number.isFinite(amount) || amount < min) return { error: `Minimum transfer is ${money(min)}.` };
  if (amount > max) return { error: `Maximum per transfer is ${money(max)}.` };

  const fee = Math.round((feeFixed + amount * (feePct / 100)) * 100) / 100;
  const recipientRef: { value: { id: number; username: string; name: string; email: string } | null } = { value: null };
  try {
    await withTransaction(async (client) => {
      const recipientRes = await client.query<{ id: number; username: string; name: string; email: string; role: string; status: string }>(
        "SELECT id, username, name, email, role, status FROM users WHERE (lower(username) = $1 OR lower(email) = $1)",
        [recipientRaw],
      );
      const recipient = recipientRes.rows[0];
      if (!recipient || recipient.role !== "user") throw new Error("Recipient account not found. Transfers are limited to trader accounts.");
      if (recipient.status === "suspended") throw new Error("This recipient account is currently unavailable.");
      if (recipient.id === user.id) throw new Error("You cannot transfer to yourself.");
      recipientRef.value = recipient;

      const senderRes = await client.query<{ balance: string }>(
        "SELECT balance FROM users WHERE id = $1 FOR UPDATE",
        [user.id],
      );
      if (Number(senderRes.rows[0].balance) < amount + fee) {
        throw new Error("Insufficient balance for this transfer, including the transfer fee.");
      }

      const dailyRes = await client.query<{ total: string }>(
        "SELECT COALESCE(SUM(amount),0)::text AS total FROM transfers WHERE sender_id = $1 AND created_at >= NOW() - INTERVAL '24 hours'",
        [user.id],
      );
      if (Number(dailyRes.rows[0].total) + amount > dailyLimit) {
        throw new Error(`24-hour transfer limit of ${money(dailyLimit)} reached.`);
      }

      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [(amount + fee).toFixed(2), user.id]);
      await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [amount.toFixed(2), recipient.id]);
      await client.query(
        `INSERT INTO transfers (sender_id, recipient_id, amount, fee, note) VALUES ($1,$2,$3,$4,$5)`,
        [user.id, recipient.id, amount.toFixed(2), fee.toFixed(2), note],
      );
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
  const recipient = recipientRef.value;
  if (recipient) {
    await notifyUser(user.id, {
      kind: "wallet",
      title: `Transfer of ${money(amount)} sent`,
      body: `${money(amount)} sent to @${recipient.username}. Transfer fee ${money(fee)}.`,
      link: "/app/transactions",
      email: {
        event: "transfer_sent",
        headline: `${money(amount)} sent to @${recipient.username}.`,
        details: [
          { label: "Recipient", value: `@${recipient.username}` },
          { label: "Amount", value: money(amount) },
          { label: "Fee", value: money(fee) },
          { label: "Total debited", value: money(amount + fee) },
          ...(note ? [{ label: "Note", value: note }] : []),
        ],
      },
    });
    await notifyUser(recipient.id, {
      kind: "wallet",
      title: `You received ${money(amount)}`,
      body: `@${user.username} sent you ${money(amount)}. Funds are available in your balance.`,
      link: "/app/transactions",
      email: {
        event: "transfer_received",
        headline: `${money(amount)} received from @${user.username}.`,
        details: [
          { label: "Sender", value: `@${user.username}` },
          { label: "Amount", value: money(amount) },
          ...(note ? [{ label: "Note", value: note }] : []),
        ],
      },
    });
  }
  revalidatePath("/app/transfers");
  revalidatePath("/app");
  return { success: `Transfer completed. ${money(amount)} sent to @${recipient?.username ?? "recipient"}.` };
}
