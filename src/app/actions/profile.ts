"use server";

import { revalidatePath } from "next/cache";
import { requireUser, hashPassword, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/notify";

export type ActionState = { error?: string; success?: string };

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") || "").trim();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  if (!name || !username) return { error: "Name and username are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };

  const clash = await sql("SELECT id FROM users WHERE username = $1 AND id <> $2", [username, user.id]);
  if (clash.rowCount && clash.rowCount > 0) return { error: "That username is already taken." };

  await sql("UPDATE users SET name = $1, username = $2 WHERE id = $3", [name, username, user.id]);
  revalidatePath("/app/profile");
  return { success: "Profile updated." };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (!current || !next) return { error: "Fill in both password fields." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };

  const res = await sql<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]);
  if (!(await verifyPassword(current, res.rows[0].password_hash))) return { error: "Current password is incorrect." };

  await sql("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(next), user.id]);
  await notifyUser(user.id, {
    kind: "security",
    title: "Password changed",
    body: "Your account password was updated. If this wasn't you, contact support immediately.",
    link: "/app/settings?tab=security",
    email: {
      event: "password_changed",
      headline: "Your password was updated.",
      details: [{ label: "Account", value: `@${user.username}` }],
    },
  });
  return { success: "Password updated." };
}

export async function submitKycAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const fullName = String(formData.get("full_name") || "").trim();
  const country = String(formData.get("country") || "").trim();
  const documentType = String(formData.get("document_type") || "").trim();
  if (!fullName || !country || !documentType) return { error: "Complete all KYC fields." };
  await sql("UPDATE users SET kyc_status = 'pending' WHERE id = $1", [user.id]);
  await notifyUser(user.id, {
    kind: "account",
    title: "KYC submitted for review",
    body: "Our verification team will review your details shortly. You'll receive a notification once a decision is made.",
    link: "/app/settings?tab=kyc",
    email: {
      event: "kyc_submitted",
      headline: "Verification documents received.",
      details: [
        { label: "Full name", value: fullName },
        { label: "Country", value: country },
        { label: "Document", value: documentType },
      ],
    },
  });
  await notifyAdmins({
    kind: "account",
    title: "KYC submission awaiting review",
    body: `${user.name} (${user.email}) submitted identity documents for verification.`,
    link: "/admin/users",
  });
  revalidatePath("/app/profile");
  revalidatePath("/app/settings");
  return { success: "KYC documents submitted for review." };
}
