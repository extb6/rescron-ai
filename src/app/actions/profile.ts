"use server";

import { revalidatePath } from "next/cache";
import { requireUser, hashPassword, verifyPassword } from "@/lib/auth";
import { sql } from "@/lib/db";
import { notifyAdmins, notifyUser } from "@/lib/notify";
import { sendVerificationEmail } from "@/lib/email-verify";

export type ActionState = { error?: string; success?: string };

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") || "").trim();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  if (!name || !username) return { error: "Name and username are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Username must be 3-20 characters (letters, numbers, underscore)." };

  const clash = await sql("SELECT id FROM users WHERE username = $1 AND id <> $2", [username, user.id]);
  if (clash.rowCount && clash.rowCount > 0) return { error: "That username is already taken." };

  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const country = String(formData.get("country") || "").trim().slice(0, 80);
  const whatsapp = String(formData.get("whatsapp") || "").trim().slice(0, 60);
  const telegram = String(formData.get("telegram") || "").trim().slice(0, 80);
  const zangi = String(formData.get("zangi") || "").trim().slice(0, 60);

  await sql(
    "UPDATE users SET name = $1, username = $2, phone = $3, country = $4, whatsapp = $5, telegram = $6, zangi = $7 WHERE id = $8",
    [name, username, phone, country, whatsapp, telegram, zangi, user.id],
  );
  revalidatePath("/app/profile");
  revalidatePath("/app/settings");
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
  const documentNumber = String(formData.get("document_number") || "").trim().slice(0, 80);
  const phone = String(formData.get("phone") || "").trim().slice(0, 40);
  const documentUrl = String(formData.get("document_url") || "").trim();
  if (!fullName || !country || !documentType) return { error: "Complete all KYC fields." };
  if (documentNumber.length < 3) return { error: "Enter your document number." };
  if (user.kyc_status === "pending") return { error: "Your KYC submission is already under review." };

  await sql(
    `INSERT INTO kyc_submissions (user_id, full_name, country, document_type, document_number, document_url, phone)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [user.id, fullName, country, documentType, documentNumber, documentUrl.slice(0, 3_000_000), phone],
  );
  await sql(
    "UPDATE users SET kyc_status = 'pending', phone = CASE WHEN $2 <> '' THEN $2 ELSE phone END, country = CASE WHEN $3 <> '' THEN $3 ELSE country END WHERE id = $1",
    [user.id, phone, country],
  );
  await notifyUser(user.id, {
    kind: "account",
    title: "KYC submitted for review",
    body: "Our verification team will review your details shortly. You'll receive a notification and email once a decision is made.",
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
    link: "/admin/kyc",
  });
  revalidatePath("/app/profile");
  revalidatePath("/app/settings");
  revalidatePath("/admin/kyc");
  return { success: "KYC documents submitted for review." };
}

export async function resendVerificationEmailAction(): Promise<ActionState> {
  const user = await requireUser();
  if (user.email_verified) return { success: "Your email is already verified." };
  const status = await sendVerificationEmail({ id: user.id, name: user.name, email: user.email });
  return {
    success:
      status === "sent"
        ? "Verification email sent. Check your inbox."
        : "Verification email queued. If you don't receive it, contact support.",
  };
}

/** Stores a resized profile photo (data URL) or clears it when passed an empty string. */
export async function updateAvatarAction(dataUrl: string): Promise<ActionState> {
  const user = await requireUser();
  const clean = String(dataUrl || "").trim();

  if (!clean) {
    await sql("UPDATE users SET avatar_url = '' WHERE id = $1", [user.id]);
    revalidatePath("/app", "layout");
    revalidatePath("/admin", "layout");
    return { success: "Profile photo removed." };
  }

  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(clean)) {
    return { error: "Unsupported image format. Use a PNG, JPG or WEBP photo." };
  }
  if (clean.length > 420_000) {
    return { error: "That photo is too large. Try a smaller image." };
  }

  await sql("UPDATE users SET avatar_url = $1 WHERE id = $2", [clean, user.id]);
  revalidatePath("/app", "layout");
  revalidatePath("/admin", "layout");
  return { success: "Profile photo updated." };
}
