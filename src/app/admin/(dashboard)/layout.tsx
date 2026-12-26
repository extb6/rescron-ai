import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getNotifications, getUnreadCount } from "@/lib/notify";
import { getControls } from "@/lib/controls";
import { DashboardShell } from "@/components/shell/DashboardShell";
import { getPublicConfig } from "@/lib/site-config";
import { getMenu } from "@/lib/menus";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [statsRes, notifications, unread, controls, config, menu] = await Promise.all([
    sql<{ balance: string; pending: number }>(
      `SELECT
        (SELECT COALESCE(SUM(balance),0)::text FROM users) AS balance,
        ((SELECT COUNT(*)::int FROM deposits WHERE status = 'pending') +
         (SELECT COUNT(*)::int FROM withdrawals WHERE status = 'pending') +
         (SELECT COUNT(*)::int FROM support_tickets WHERE status = 'open')) AS pending`,
    ),
    getNotifications("admin", admin.id, 30),
    getUnreadCount("admin", admin.id),
    getControls(),
    getPublicConfig().catch(() => null),
    getMenu("admin").catch(() => undefined),
  ]);

  return (
    <div className="min-h-screen bg-ink-950">
      <div className="grid-bg pointer-events-none fixed inset-0 opacity-25" />
      <DashboardShell
        mode="admin"
        name={admin.name}
        username={admin.username}
        email={admin.email}
        role={admin.role}
        platformBalance={Number(statsRes.rows[0]?.balance ?? 0)}
        pendingCount={Number(statsRes.rows[0]?.pending ?? 0)}
        initialNotifications={notifications}
        initialUnread={unread}
        announcement={controls.maintenance_mode ? "Maintenance mode is active on the user dashboard." : ""}
        logo={config?.favicon || "/icon.png"}
        companyName={config?.companyName}
        avatar={admin.avatar_url || ""}
        nav={menu}
      />
      <main className="relative mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
        {children}
      </main>
    </div>
  );
}
