"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser, requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getNotifications, notifyAdmins, notifyUser } from "@/lib/notify";
import { setUserPrefs, DEFAULT_PREFS } from "@/lib/prefs";

export type ActionState = { error?: string; success?: string };

async function markRead(id: number): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const audience = user.role === "admin" ? "admin" : "user";
  if (audience === "admin") {
    await sql("UPDATE notifications SET read_at = NOW() WHERE id = $1 AND audience = 'admin' AND read_at IS NULL", [id]);
  } else {
    await sql(
      "UPDATE notifications SET read_at = NOW() WHERE id = $1 AND audience = 'user' AND (user_id = $2 OR user_id IS NULL) AND read_at IS NULL",
      [id, user.id],
    );
  }
  revalidatePath(user.role === "admin" ? "/admin" : "/app");
}

export async function markNotificationReadAction(id: number): Promise<void> {
  if (!Number.isFinite(id)) return;
  await markRead(id);
}

export async function markAllNotificationsReadAction(): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  if (user.role === "admin") {
    await sql("UPDATE notifications SET read_at = NOW() WHERE audience = 'admin' AND read_at IS NULL");
    revalidatePath("/admin");
  } else {
    await sql(
      "UPDATE notifications SET read_at = NOW() WHERE audience = 'user' AND (user_id = $1 OR user_id IS NULL) AND read_at IS NULL",
      [user.id],
    );
    revalidatePath("/app");
  }
}

export async function getUserNotificationsAction(): Promise<{
  notifications: Awaited<ReturnType<typeof getNotifications>>;
  unread: number;
}> {
  const user = await getSessionUser();
  if (!user) return { notifications: [], unread: 0 };
  const audience = user.role === "admin" ? "admin" : "user";
  const notifications = await getNotifications(audience, user.id, 30);
  return { notifications, unread: notifications.filter((n) => !n.read_at).length };
}

export async function saveUserPrefsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const values: Record<string, string> = {};
  for (const key of Object.keys(DEFAULT_PREFS)) {
    const raw = formData.get(key);
    if (raw !== null) values[key] = String(raw).trim().slice(0, 80);
  }
  await setUserPrefs(user.id, values);
  revalidatePath("/app/settings");
  revalidatePath("/app");
  return { success: "Preferences saved." };
}

export async function createTicketAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const subject = String(formData.get("subject") || "").trim();
  const category = String(formData.get("category") || "general").trim();
  const message = String(formData.get("message") || "").trim();
  if (!subject || message.length < 10) return { error: "Add a subject and a message of at least 10 characters." };

  const res = await sql<{ id: number }>(
    "INSERT INTO support_tickets (user_id, subject, category, message) VALUES ($1,$2,$3,$4) RETURNING id",
    [user.id, subject.slice(0, 160), category.slice(0, 40), message.slice(0, 3000)],
  );
  await notifyUser(user.id, {
    kind: "support",
    title: "Support ticket received",
    body: `We received "${subject}". Our team typically replies within 24 hours.`,
    link: "/app/help",
    email: {
      event: "support_ticket",
      headline: "We received your support request.",
      details: [
        { label: "Subject", value: subject },
        { label: "Category", value: category },
      ],
    },
  });
  await notifyAdmins({
    kind: "support",
    title: `New support ticket: ${subject}`,
    body: `${user.name} (${user.email}) · ${category} · ticket #${res.rows[0].id}`,
    link: "/admin/support",
  });
  revalidatePath("/app/help");
  return { success: "Ticket submitted. You'll be notified when our team replies." };
}
