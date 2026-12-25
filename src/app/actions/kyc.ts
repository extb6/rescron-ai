"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/notify";

export type ActionState = { error?: string; success?: string };

export async function reviewKycAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const decision = String(formData.get("decision") || "");
  const reason = String(formData.get("reason") || "").trim().slice(0, 400);
  if (!Number.isFinite(id) || !["verified", "rejected"].includes(decision)) return { error: "Choose approve or decline." };
  if (decision === "rejected" && !reason) return { error: "Add a reason so the user knows what to fix." };

  const res = await sql<{ user_id: number; full_name: string; country: string; document_type: string }>(
    "SELECT user_id, full_name, country, document_type FROM kyc_submissions WHERE id = $1",
    [id],
  );
  const submission = res.rows[0];
  if (!submission) return { error: "KYC submission not found." };

  await sql("UPDATE kyc_submissions SET status = $1, reason = $2, reviewed_at = NOW() WHERE id = $3", [decision, reason, id]);
  await sql("UPDATE users SET kyc_status = $1 WHERE id = $2", [decision, submission.user_id]);

  await notifyUser(submission.user_id, {
    kind: "account",
    title: decision === "verified" ? "KYC approved" : "KYC declined",
    body:
      decision === "verified"
        ? "Your identity is verified. Restricted features and the Ambassador programme are now unlocked."
        : reason || "Your KYC submission was declined. Please resubmit clearer documents from Settings → KYC.",
    link: "/app/settings?tab=kyc",
    email: {
      event: decision === "verified" ? "kyc_approved" : "kyc_declined",
      headline: decision === "verified" ? "Identity verified." : "Verification declined.",
      message: reason || undefined,
      details: [
        { label: "Status", value: decision === "verified" ? "Approved" : "Declined" },
        ...(reason ? [{ label: "Reviewer note", value: reason }] : []),
      ],
    },
  });

  revalidatePath("/admin/kyc");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: decision === "verified" ? "KYC approved and the user has been emailed." : "KYC declined and the user has been emailed." };
}

export async function setKycStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const userId = Number(formData.get("user_id"));
  const decision = String(formData.get("decision") || "");
  const reason = String(formData.get("reason") || "").trim().slice(0, 400);
  if (!Number.isFinite(userId) || !["verified", "rejected", "pending", "none"].includes(decision)) {
    return { error: "Invalid KYC status." };
  }
  await sql("UPDATE users SET kyc_status = $1 WHERE id = $2", [decision, userId]);
  if (decision === "verified" || decision === "rejected") {
    await notifyUser(userId, {
      kind: "account",
      title: decision === "verified" ? "KYC approved" : "KYC declined",
      body:
        decision === "verified"
          ? "Your identity is verified. Restricted features and the Ambassador programme are now unlocked."
          : reason || "Your KYC submission was declined. Please resubmit from Settings → KYC.",
      link: "/app/settings?tab=kyc",
      email: {
        event: decision === "verified" ? "kyc_approved" : "kyc_declined",
        headline: decision === "verified" ? "Identity verified." : "Verification declined.",
        message: reason || undefined,
      },
    });
  }
  revalidatePath("/admin/kyc");
  revalidatePath("/admin/users");
  return { success: `KYC status set to ${decision}.` };
}
