import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getNotifications, getUnreadCount } from "@/lib/notify";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const audience = user.role === "admin" ? "admin" : "user";
  const [notifications, unread] = await Promise.all([
    getNotifications(audience, user.id, 30),
    getUnreadCount(audience, user.id),
  ]);
  return NextResponse.json({ notifications, unread });
}
