import { Megaphone } from "lucide-react";
import { sql } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { BroadcastForm } from "@/components/admin/BroadcastForm";

export const metadata = { title: "Admin · Broadcasts" };
export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ user_id?: string }>;
}) {
  const [{ user_id }, users, sent] = await Promise.all([
    searchParams,
    sql<{ id: number; name: string; email: string }>(
      "SELECT id, name, email FROM users WHERE role = 'user' ORDER BY name ASC LIMIT 200",
    ),
    sql<{ id: number; audience: string; kind: string; title: string; body: string; created_at: string }>(
      `SELECT id, audience, kind, title, body, created_at FROM notifications
       WHERE kind IN ('announcement','system') ORDER BY created_at DESC LIMIT 20`,
    ),
  ]);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Communication</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Notifications &amp; broadcasts</h1>
        <p className="mt-1 text-sm text-slate-400">
          Send an alert to every user or to one account. It appears in the navbar bell and opens in a detail popup.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Megaphone className="h-4 w-4 text-brand-bright" /> Compose notification
          </h2>
          <div className="mt-5">
            <BroadcastForm users={users.rows} initialUserId={Number(user_id) || undefined} />
          </div>
        </section>

        <section className="neon-card">
          <h2 className="text-sm font-semibold text-white">Recent broadcasts</h2>
          {sent.rows.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No broadcasts sent yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-white/[0.05]">
              {sent.rows.map((n) => (
                <div key={n.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-white">{n.title}</p>
                    <span className="font-mono text-[10px] text-slate-600" suppressHydrationWarning>{dateTime(n.created_at)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{n.body}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-brand-bright">{n.kind} · {n.audience}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
