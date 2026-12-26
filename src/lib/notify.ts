import { sql } from "./db";
import { sendEventEmail, sendUserEmail, type EmailEvent } from "./email";

export type AppNotification = {
  id: number;
  user_id: number | null;
  audience: "user" | "admin";
  kind: string;
  title: string;
  body: string;
  link: string;
  read_at: string | null;
  created_at: string;
};

export type EmailPayload = {
  event: EmailEvent;
  subject?: string;
  headline?: string;
  intro?: string;
  message?: string;
  details?: { label: string; value: string }[];
  ctaLabel?: string;
  ctaHref?: string;
  footnote?: string;
  force?: boolean;
};

type NotifyInput = {
  userId?: number | null;
  audience?: "user" | "admin";
  kind?: string;
  title: string;
  body?: string;
  link?: string;
  email?: EmailPayload;
};

/** Create one notification and optionally dispatch its branded event email. Failures never break the business action. */
export async function notify(input: NotifyInput): Promise<void> {
  try {
    const isUser = (input.audience ?? "user") === "user";
    if (input.userId && isUser) {
      const kind = input.kind ?? "system";
      const gate =
        kind === "trade" ? "notify_trades" :
        kind === "wallet" ? "notify_wallet" :
        kind === "bot" ? "notify_bots" : null;
      if (gate) {
        const pref = await sql<{ value: string }>(
          "SELECT value FROM user_prefs WHERE user_id = $1 AND key = $2",
          [input.userId, gate],
        );
        if (pref.rows[0]?.value === "false") {
          if (input.email?.force) await sendUserEmail(input.userId, input.email);
          return;
        }
      }
    }
    await sql(
      `INSERT INTO notifications (user_id, audience, kind, title, body, link)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        input.userId ?? null,
        input.audience ?? "user",
        input.kind ?? "system",
        input.title,
        input.body ?? "",
        input.link ?? "",
      ],
    );
    if (input.email) {
      if (input.userId && isUser) {
        await sendUserEmail(input.userId, input.email);
      } else {
        await sendEventEmail({ ...input.email, to: "admin@vornexchain.pro" });
      }
    }
  } catch {
    /* notification delivery is best-effort */
  }
}

export function notifyUser(userId: number, input: Omit<NotifyInput, "userId" | "audience">): Promise<void> {
  return notify({ ...input, userId, audience: "user" });
}

export function notifyAdmins(input: Omit<NotifyInput, "userId" | "audience">): Promise<void> {
  return notify({ ...input, audience: "admin" });
}

/** Fan out a broadcast to every non-admin account, with optional email delivery. */
export async function notifyAllUsers(input: Omit<NotifyInput, "userId" | "audience">): Promise<void> {
  try {
    const res = await sql<{ id: number; name: string; email: string }>(
      `SELECT id, name, email FROM users
       WHERE role = 'user' AND status <> 'suspended'
         AND NOT EXISTS (
           SELECT 1 FROM user_prefs p
           WHERE p.user_id = users.id AND p.key = 'notify_announcements' AND p.value = 'false'
         )`,
    );
    for (const u of res.rows) {
      await sql(
        `INSERT INTO notifications (user_id, audience, kind, title, body, link)
         VALUES ($1,'user',$2,$3,$4,$5)`,
        [u.id, input.kind ?? "announcement", input.title, input.body ?? "", input.link ?? ""],
      );
      if (input.email) {
        await sendEventEmail({
          ...input.email,
          to: u.email,
          userId: u.id,
          name: u.name,
          headline: input.email.headline || input.title,
          message: input.email.message || input.body,
        });
      }
    }
  } catch {
    /* best-effort */
  }
}

export async function getNotifications(
  audience: "user" | "admin",
  userId: number,
  limit = 30,
): Promise<AppNotification[]> {
  try {
    const res = await sql<AppNotification>(
      audience === "admin"
        ? `SELECT id, user_id, audience, kind, title, body, link, read_at, created_at
           FROM notifications WHERE audience = 'admin' ORDER BY created_at DESC LIMIT $1`
        : `SELECT id, user_id, audience, kind, title, body, link, read_at, created_at
           FROM notifications
           WHERE audience = 'user' AND (user_id = $2 OR user_id IS NULL)
           ORDER BY created_at DESC LIMIT $1`,
      audience === "admin" ? [limit] : [limit, userId],
    );
    return res.rows;
  } catch {
    return [];
  }
}

export async function getUnreadCount(audience: "user" | "admin", userId: number): Promise<number> {
  try {
    const res = await sql<{ count: string }>(
      audience === "admin"
        ? `SELECT COUNT(*)::text AS count FROM notifications WHERE audience = 'admin' AND read_at IS NULL`
        : `SELECT COUNT(*)::text AS count FROM notifications
           WHERE audience = 'user' AND (user_id = $1 OR user_id IS NULL) AND read_at IS NULL`,
      audience === "admin" ? [] : [userId],
    );
    return Number(res.rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
}
