import { sql } from "./db";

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

type NotifyInput = {
  userId?: number | null;
  audience?: "user" | "admin";
  kind?: string;
  title: string;
  body?: string;
  link?: string;
};

/** Create one notification. Failures never break the underlying business action. */
export async function notify(input: NotifyInput): Promise<void> {
  try {
    if (input.userId && (input.audience ?? "user") === "user") {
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
        if (pref.rows[0]?.value === "false") return;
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

/** Fan out a broadcast to every non-admin account. */
export async function notifyAllUsers(input: Omit<NotifyInput, "userId" | "audience">): Promise<void> {
  try {
    await sql(
      `INSERT INTO notifications (user_id, audience, kind, title, body, link)
       SELECT id, 'user', $1, $2, $3, $4 FROM users
       WHERE role = 'user' AND status <> 'suspended'
         AND NOT EXISTS (
           SELECT 1 FROM user_prefs p
           WHERE p.user_id = users.id AND p.key = 'notify_announcements' AND p.value = 'false'
         )`,
      [input.kind ?? "announcement", input.title, input.body ?? "", input.link ?? ""],
    );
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
