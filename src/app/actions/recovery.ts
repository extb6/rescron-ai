"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/notify";
import { addWorkingDays, computeRecoveryFee, getRecoverySettings } from "@/lib/recovery";
import { kycBlockMessage } from "@/lib/kyc";

export type ActionState = { error?: string; success?: string };

export async function submitRecoveryRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const settings = await getRecoverySettings();
  if (!settings.enabled) return { error: "Fund recovery requests are temporarily unavailable." };
  const blocked = await kycBlockMessage(user, "recovery");
  if (blocked) return { error: blocked };

  const source = String(formData.get("source") || "external") === "internal" ? "internal" : "external";
  const projectName = String(formData.get("project_name") || "").trim().slice(0, 160);
  const amount = Number(formData.get("amount") || 0);
  const lossDate = String(formData.get("loss_date") || "").trim().slice(0, 40);
  const description = String(formData.get("description") || "").trim();
  const evidence = String(formData.get("evidence") || "").trim().slice(0, 500);

  if (source === "external" && !projectName) return { error: "Tell us the name of the project or scheme." };
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Enter the amount you lost." };
  if (!lossDate) return { error: "Enter the date the loss occurred." };
  if (description.length < 20) return { error: "Describe what happened in at least 20 characters." };

  const existing = await sql<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM fund_recovery_requests WHERE user_id = $1 AND status IN ('pending_review','awaiting_fee','fee_paid','processing')",
    [user.id],
  );
  if (Number(existing.rows[0].count) > 0) {
    return { error: "You already have an active fund recovery request. Track its progress below." };
  }

  const fee = computeRecoveryFee(amount, settings);
  const res = await sql<{ id: number }>(
    `INSERT INTO fund_recovery_requests (user_id, source, project_name, amount, loss_date, description, evidence, fee_amount)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [user.id, source, projectName || "VornexChain", amount.toFixed(2), lossDate, description.slice(0, 3000), evidence, fee.toFixed(2)],
  );

  await notifyUser(user.id, {
    kind: "support",
    title: "Fund recovery request received",
    body: `Your request #${res.rows[0].id} is waiting for review. We will email you once a decision is made.`,
    link: "/app/recovery",
    email: {
      event: "fund_recovery_submitted",
      headline: "Your fund recovery request is waiting for review.",
      details: [
        { label: "Request", value: `#${res.rows[0].id}` },
        { label: "Amount lost", value: `$${amount.toFixed(2)}` },
        { label: "Source", value: source === "internal" ? "VornexChain platform" : projectName || "External project" },
        { label: "Data-mining fee", value: `$${fee.toFixed(2)} (payable after approval)` },
      ],
    },
  });
  await notifyAdmins({
    kind: "support",
    title: "New fund recovery request",
    body: `${user.name} (${user.email}) submitted a recovery request for $${amount.toFixed(2)}.`,
    link: "/admin/recovery",
  });
  revalidatePath("/app/recovery");
  revalidatePath("/app");
  revalidatePath("/admin/recovery");
  return { success: "Request submitted. You can follow every step below." };
}

export async function submitRecoveryFeeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const ref = String(formData.get("payment_ref") || "").trim().slice(0, 200);
  if (!Number.isFinite(id) || ref.length < 4) return { error: "Enter the transaction hash or payment reference." };
  const res = await sql<{ id: number }>(
    `UPDATE fund_recovery_requests SET payment_ref = $1, status = 'fee_paid', updated_at = NOW()
     WHERE id = $2 AND user_id = $3 AND status = 'awaiting_fee' RETURNING id`,
    [ref, id, user.id],
  );
  if (!res.rows[0]) return { error: "This request is not awaiting a fee payment." };
  await notifyUser(user.id, {
    kind: "support",
    title: "Fee payment submitted",
    body: "We received your payment reference. Our team will confirm it and start cloud data mining.",
    link: "/app/recovery",
    email: {
      event: "fund_recovery_review",
      headline: "Your data-mining fee payment is being confirmed.",
      details: [{ label: "Reference", value: ref }],
    },
  });
  await notifyAdmins({
    kind: "support",
    title: "Recovery fee payment submitted",
    body: `${user.name} submitted a payment reference for recovery request #${id}.`,
    link: "/admin/recovery",
  });
  revalidatePath("/app/recovery");
  revalidatePath("/admin/recovery");
  return { success: "Payment reference received. Cloud data mining starts as soon as it is confirmed." };
}

export async function approveRecoveryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 400);
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string; source: string; fee_amount: string }>(
    `UPDATE fund_recovery_requests SET status = 'awaiting_fee', admin_note = $2, updated_at = NOW()
     WHERE id = $1 AND status = 'pending_review' RETURNING user_id, amount, source, fee_amount`,
    [id, note],
  );
  const row = res.rows[0];
  if (row) {
    await notifyUser(row.user_id, {
      kind: "support",
      title: "Fund recovery request approved",
      body: "Pay the data-mining fee using the wallet details on your recovery page, then submit the payment reference.",
      link: "/app/recovery",
      email: {
        event: "fund_recovery_approved",
        headline: "Your fund recovery request was approved.",
        message: note || undefined,
        details: [
          { label: "Request", value: `#${id}` },
          { label: "Data-mining fee", value: `$${Number(row.fee_amount).toFixed(2)}` },
          { label: "Source", value: row.source === "internal" ? "VornexChain platform" : "External project" },
        ],
      },
    });
  }
  revalidatePath("/admin/recovery");
  revalidatePath("/app/recovery");
}

export async function declineRecoveryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 400);
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number }>(
    `UPDATE fund_recovery_requests SET status = 'declined', admin_note = $2, updated_at = NOW()
     WHERE id = $1 AND status IN ('pending_review','awaiting_fee','fee_paid') RETURNING user_id`,
    [id, note],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "support",
      title: "Fund recovery request declined",
      body: note || "After reviewing your submission we are unable to proceed with this recovery request.",
      link: "/app/recovery",
      email: {
        event: "fund_recovery_declined",
        headline: "Your fund recovery request was declined.",
        message: note || undefined,
        details: [{ label: "Request", value: `#${id}` }],
      },
    });
  }
  revalidatePath("/admin/recovery");
  revalidatePath("/app/recovery");
}

export async function confirmRecoveryFeeAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  const settings = await getRecoverySettings();
  const reqRes = await sql<{ user_id: number; source: string; amount: string }>(
    "SELECT user_id, source, amount::text AS amount FROM fund_recovery_requests WHERE id = $1",
    [id],
  );
  const req = reqRes.rows[0];
  if (!req) return;
  const days = req.source === "internal" ? settings.internalDays : settings.externalDays;
  const now = new Date();
  const due = addWorkingDays(now, days);
  const res = await sql<{ id: number }>(
    `UPDATE fund_recovery_requests
     SET status = 'processing', started_at = $2, due_at = $3, updated_at = NOW()
     WHERE id = $1 AND status IN ('awaiting_fee','fee_paid') RETURNING id`,
    [id, now.toISOString(), due.toISOString()],
  );
  if (res.rows[0]) {
    await notifyUser(req.user_id, {
      kind: "support",
      title: "Cloud data mining started",
      body: `Your fee payment was confirmed. Tracing has begun and should complete within ${days} working days.`,
      link: "/app/recovery",
      email: {
        event: "fund_recovery_fee_confirmed",
        headline: "Payment confirmed — cloud data mining has begun.",
        details: [
          { label: "Request", value: `#${id}` },
          { label: "Estimated completion", value: due.toDateString() },
        ],
      },
    });
  }
  revalidatePath("/admin/recovery");
  revalidatePath("/app/recovery");
}

export async function completeRecoveryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const note = String(formData.get("note") || "").trim().slice(0, 600);
  if (!Number.isFinite(id)) return;
  const res = await sql<{ user_id: number; amount: string }>(
    `UPDATE fund_recovery_requests SET status = 'completed', completed_at = NOW(), admin_note = $2, updated_at = NOW()
     WHERE id = $1 AND status = 'processing' RETURNING user_id, amount::text AS amount`,
    [id, note],
  );
  if (res.rows[0]) {
    await notifyUser(res.rows[0].user_id, {
      kind: "support",
      title: "Fund recovery completed",
      body: note || "Your recovery process is complete. Review the final report on your recovery page.",
      link: "/app/recovery",
      email: {
        event: "fund_recovery_completed",
        headline: "Your recovery process is complete.",
        message: note || undefined,
        details: [{ label: "Request", value: `#${id}` }],
      },
    });
  }
  revalidatePath("/admin/recovery");
  revalidatePath("/app/recovery");
}
