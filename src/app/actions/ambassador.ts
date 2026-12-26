"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/notify";
import { getAmbassadorSettings } from "@/lib/ambassador";
import { kycBlockMessage } from "@/lib/kyc";

export type ActionState = { error?: string; success?: string };

export async function submitAmbassadorRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const settings = await getAmbassadorSettings();
  if (!settings.enabled) return { error: "The Ambassador programme is temporarily closed." };
  const blocked = await kycBlockMessage(user, "ambassador");
  if (blocked) return { error: "Complete KYC verification before applying to become an Ambassador." };
  if (user.kyc_status !== "verified") return { error: "Only KYC-verified users can apply to become an Ambassador." };
  if (user.ambassador_status === "ambassador") return { error: "You are already a VornexChain Ambassador." };

  const existing = await sql<{ id: number; status: string }>(
    "SELECT id, status FROM ambassador_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1",
    [user.id],
  );
  if (existing.rows[0] && ["pending_fee", "pending_review"].includes(existing.rows[0].status)) {
    return { error: "You already have an Ambassador application in progress." };
  }
  const note = String(formData.get("note") || "").trim().slice(0, 600);
  const res = await sql<{ id: number }>(
    "INSERT INTO ambassador_requests (user_id, status, fee_amount, note) VALUES ($1,'pending_fee',$2,$3) RETURNING id",
    [user.id, settings.fee.toFixed(2), note],
  );
  await sql("UPDATE users SET ambassador_status = 'pending' WHERE id = $1 AND ambassador_status = 'none'", [user.id]);
  await notifyUser(user.id, {
    kind: "account",
    title: "Ambassador application received",
    body: `Your application #${res.rows[0].id} is waiting for the submission fee. Pay the fee and submit the payment reference to complete your application.`,
    link: "/app/ambassador",
    email: {
      event: "ambassador_request",
      headline: "Your Ambassador application is in.",
      details: [
        { label: "Application", value: `#${res.rows[0].id}` },
        { label: "Submission fee", value: `$${settings.fee.toFixed(2)}` },
      ],
    },
  });
  await notifyAdmins({
    kind: "account",
    title: "New Ambassador application",
    body: `${user.name} (${user.email}) applied to become an Ambassador.`,
    link: "/admin/ambassador",
  });
  revalidatePath("/app/ambassador");
  revalidatePath("/admin/ambassador");
  return { success: "Application started. Pay the submission fee below and submit your payment reference." };
}

export async function submitAmbassadorFeeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const ref = String(formData.get("payment_ref") || "").trim().slice(0, 200);
  if (!Number.isFinite(id) || ref.length < 4) return { error: "Enter the transaction hash or payment reference." };
  const res = await sql<{ id: number }>(
    `UPDATE ambassador_requests SET payment_ref = $1, status = 'pending_review'
     WHERE id = $2 AND user_id = $3 AND status = 'pending_fee' RETURNING id`,
    [ref, id, user.id],
  );
  if (!res.rows[0]) return { error: "This application is not awaiting a fee payment." };
  await notifyUser(user.id, {
    kind: "account",
    title: "Ambassador fee submitted",
    body: "Your payment reference is with our review team. You will receive a decision shortly.",
    link: "/app/ambassador",
    email: {
      event: "ambassador_fee_received",
      headline: "We received your Ambassador fee submission.",
      details: [{ label: "Reference", value: ref }],
    },
  });
  await notifyAdmins({
    kind: "account",
    title: "Ambassador fee submitted",
    body: `${user.name} submitted a fee reference for Ambassador application #${id}.`,
    link: "/admin/ambassador",
  });
  revalidatePath("/app/ambassador");
  revalidatePath("/admin/ambassador");
  return { success: "Payment reference submitted. Our team will review your application." };
}

export async function reviewAmbassadorRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const decision = String(formData.get("decision") || "");
  const note = String(formData.get("note") || "").trim().slice(0, 400);
  if (!Number.isFinite(id) || !["approved", "declined"].includes(decision)) return { error: "Choose approve or decline." };
  const res = await sql<{ user_id: number }>(
    "SELECT user_id FROM ambassador_requests WHERE id = $1",
    [id],
  );
  const req = res.rows[0];
  if (!req) return { error: "Application not found." };

  if (decision === "approved") {
    await sql("UPDATE ambassador_requests SET status = 'approved', admin_note = $2, reviewed_at = NOW() WHERE id = $1", [id, note]);
    await sql(
      "UPDATE users SET ambassador_status = 'ambassador', ambassador_since = COALESCE(ambassador_since, NOW()) WHERE id = $1",
      [req.user_id],
    );
    await notifyUser(req.user_id, {
      kind: "account",
      title: "Welcome, Ambassador",
      body: "Your account has been upgraded to Ambassador. Your boosted commission, privileges and tasks are now live.",
      link: "/app/ambassador",
      email: {
        event: "ambassador_approved",
        headline: "Welcome to the Ambassador circle.",
        message: note || undefined,
        details: [{ label: "Application", value: `#${id}` }],
      },
    });
  } else {
    await sql("UPDATE ambassador_requests SET status = 'declined', admin_note = $2, reviewed_at = NOW() WHERE id = $1", [id, note]);
    await sql("UPDATE users SET ambassador_status = 'none' WHERE id = $1 AND ambassador_status = 'pending'", [req.user_id]);
    await notifyUser(req.user_id, {
      kind: "account",
      title: "Ambassador application declined",
      body: note || "Your Ambassador application was not approved at this time.",
      link: "/app/ambassador",
      email: {
        event: "ambassador_declined",
        headline: "Your Ambassador application was not approved.",
        message: note || undefined,
      },
    });
  }
  revalidatePath("/admin/ambassador");
  revalidatePath("/admin/users");
  revalidatePath("/app/ambassador");
  return { success: decision === "approved" ? "Ambassador approved and user upgraded." : "Application declined." };
}

export async function setAmbassadorStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const userId = Number(formData.get("user_id"));
  const action = String(formData.get("action") || "");
  if (!Number.isFinite(userId) || !["make", "downgrade"].includes(action)) return;
  if (action === "make") {
    await sql(
      "UPDATE users SET ambassador_status = 'ambassador', ambassador_since = COALESCE(ambassador_since, NOW()) WHERE id = $1",
      [userId],
    );
    await notifyUser(userId, {
      kind: "account",
      title: "Welcome, Ambassador",
      body: "An administrator upgraded your account to Ambassador. Your privileges are now active.",
      link: "/app/ambassador",
      email: {
        event: "ambassador_approved",
        headline: "You are now a VornexChain Ambassador.",
      },
    });
  } else {
    await sql("UPDATE users SET ambassador_status = 'none', ambassador_since = NULL WHERE id = $1", [userId]);
    await notifyUser(userId, {
      kind: "account",
      title: "Ambassador status updated",
      body: "Your account has been returned to a standard trader account.",
      link: "/app",
      email: {
        event: "ambassador_downgraded",
        headline: "Your Ambassador status has changed.",
      },
    });
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin/ambassador");
  revalidatePath("/app/ambassador");
  revalidatePath("/app");
}

export async function saveAmbassadorTaskAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim().slice(0, 120);
  const description = String(formData.get("description") || "").trim().slice(0, 400);
  const metric = String(formData.get("metric") || "referrals").trim();
  const target = Number(formData.get("target_value") || 1);
  const reward = String(formData.get("reward") || "").trim().slice(0, 120);
  const sort = Math.floor(Number(formData.get("sort") || 0));
  const status = formData.get("status") === "on";
  if (!title) return { error: "Task title is required." };
  if (!Number.isFinite(target) || target <= 0) return { error: "Target must be greater than zero." };
  if (id > 0) {
    await sql(
      `UPDATE ambassador_tasks SET title=$1, description=$2, metric=$3, target_value=$4, reward=$5, sort=$6, status=$7, updated_at=NOW() WHERE id=$8`,
      [title, description, metric, target, reward, sort, status, id],
    );
  } else {
    await sql(
      "INSERT INTO ambassador_tasks (title, description, metric, target_value, reward, sort, status) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      [title, description, metric, target, reward, sort, status],
    );
  }
  if (status) {
    const ambassadors = await sql<{ id: number }>(
      "SELECT id FROM users WHERE ambassador_status = 'ambassador' AND status = 'active'",
    );
    for (const a of ambassadors.rows) {
      await notifyUser(a.id, {
        kind: "account",
        title: id > 0 ? "Ambassador task updated" : "New ambassador task",
        body: `${title} — ${reward || "New reward"} · target ${target} ${metric}.`,
        link: "/app/ambassador",
        email: {
          event: "ambassador_task",
          headline: title,
          message: description || undefined,
          details: [
            { label: "Task", value: title },
            { label: "Target", value: `${target} ${metric}` },
            { label: "Reward", value: reward || "—" },
          ],
        },
      }).catch(() => {});
    }
  }
  revalidatePath("/admin/ambassador");
  revalidatePath("/app/ambassador");
  return { success: id > 0 ? "Task updated." : "Task created." };
}

export async function deleteAmbassadorTaskAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM ambassador_tasks WHERE id = $1", [id]);
  revalidatePath("/admin/ambassador");
  revalidatePath("/app/ambassador");
}
