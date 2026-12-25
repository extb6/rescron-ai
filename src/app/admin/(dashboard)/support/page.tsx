import { LifeBuoy } from "lucide-react";
import { sql } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { TicketReplyForm } from "@/components/admin/TicketReplyForm";

export const metadata = { title: "Admin · Support" };
export const dynamic = "force-dynamic";

type Ticket = {
  id: number;
  user_id: number;
  subject: string;
  category: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
  user_name: string;
  user_email: string;
};

export default async function AdminSupportPage() {
  const tickets = await sql<Ticket>(
    `SELECT t.*, u.name AS user_name, u.email AS user_email
     FROM support_tickets t JOIN users u ON u.id = t.user_id
     ORDER BY (t.status = 'open') DESC, t.created_at DESC LIMIT 60`,
  );

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Customer care</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Support tickets</h1>
        <p className="mt-1 text-sm text-slate-400">Reply to user enquiries. Every reply creates a notification on the user dashboard.</p>
      </div>

      <section className="neon-card">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <LifeBuoy className="h-4 w-4 text-brand-bright" /> {tickets.rows.length} tickets
        </h2>
        {tickets.rows.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No tickets submitted yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {tickets.rows.map((t) => (
              <div key={t.id} className="rounded-xl border border-white/10 bg-black/25 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">#{t.id} · {t.subject}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                      {t.user_name} ({t.user_email}) · {t.category} · {dateTime(t.created_at)}
                    </p>
                  </div>
                  <span className={`badge ${t.status === "open" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : t.status === "closed" ? "border-white/10 bg-white/5 text-slate-400" : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"}`}>
                    {t.status}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{t.message}</p>
                <TicketReplyForm id={t.id} existing={t.admin_reply} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
