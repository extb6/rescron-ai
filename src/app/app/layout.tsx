import { requireUser } from "@/lib/auth";
import { accrueUser } from "@/lib/profit";
import { sql } from "@/lib/db";
import { getNotifications, getUnreadCount } from "@/lib/notify";
import { getControls } from "@/lib/controls";
import { getUserPrefs } from "@/lib/prefs";
import { DashboardShell } from "@/components/shell/DashboardShell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  await accrueUser(user.id).catch(() => {});
  const [fresh, notifications, unread, controls, prefs] = await Promise.all([
    sql<{ balance: string }>("SELECT balance FROM users WHERE id = $1", [user.id]),
    getNotifications("user", user.id, 30),
    getUnreadCount("user", user.id),
    getControls(),
    getUserPrefs(user.id),
  ]);
  const balance = Number(fresh.rows[0]?.balance ?? user.balance);
  const announcement = controls.maintenance_mode
    ? "Maintenance mode is active — some actions may be temporarily unavailable."
    : controls.announcement;

  return (
    <div className={`min-h-screen bg-ink-950 ${prefs.compact_view === "true" ? "compact-ui" : ""}`}>
      <div className="grid-bg pointer-events-none fixed inset-0 opacity-30" />
      <DashboardShell
        mode="user"
        name={user.name}
        username={user.username}
        email={user.email}
        role={user.role}
        balance={balance}
        initialNotifications={notifications}
        initialUnread={unread}
        announcement={announcement}
      />
      <main className="relative mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
        {children}
      </main>
    </div>
  );
}
