import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getControls } from "@/lib/controls";
import { HelpCenter } from "@/components/app/HelpCenter";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export const metadata = { title: "Help & Support" };
export const dynamic = "force-dynamic";

type Ticket = {
  id: number;
  subject: string;
  category: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
};

export default async function HelpPage() {
  const user = await requireUser();
  const [tickets, controls] = await Promise.all([
    sql<Ticket>(
      `SELECT id, subject, category, message, status, admin_reply, created_at
       FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
      [user.id],
    ),
    getControls(),
  ]);
  return (
    <div className="space-y-6">
      <Link
        href="/app/recovery"
        className="neon-card flex flex-col items-start justify-between gap-4 border-neon-amber/25 bg-gradient-to-r from-neon-amber/[0.08] via-ink-900 to-ink-900 p-5 transition hover:border-neon-amber/45 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-neon-amber/30 bg-neon-amber/10 text-neon-amber">
            <RotateCcw className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Lost funds? Submit a fund recovery request</p>
            <p className="mt-1 text-xs text-slate-400">Track every step from review to cloud data mining and settlement.</p>
          </div>
        </div>
        <span className="btn-primary shrink-0 px-4 py-2.5 text-xs">Open Fund Recovery</span>
      </Link>
      <HelpCenter tickets={tickets.rows} supportEmail={controls.support_email} />
    </div>
  );
}
