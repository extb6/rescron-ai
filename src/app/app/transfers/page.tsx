import { ArrowLeftRight, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { dateTime, money } from "@/lib/format";
import { TransferForm } from "@/components/app/TransferForm";

export const metadata = { title: "Transfers" };
export const dynamic = "force-dynamic";

export default async function TransfersPage() {
  const user = await requireUser();
  const res = await sql<{ id: number; type: string; amount: number; description: string; created_at: string }>(
    `SELECT id, type, amount::float8 AS amount, description, created_at
     FROM transactions
     WHERE user_id = $1 AND description ILIKE 'Transfer %'
     ORDER BY created_at DESC LIMIT 25`,
    [user.id],
  );
  const transfers = res.rows;

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">P2P</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Internal Transfers</h1>
        <p className="mt-1 text-sm text-slate-400">Send balance instantly to another Rescron AI trader.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <ArrowLeftRight className="h-4 w-4 text-neon-cyan" /> New transfer
          </h2>
          <div className="mt-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Your balance</p>
            <p className="font-mono text-2xl font-bold text-white">{money(user.balance)}</p>
          </div>
          <div className="mt-4">
            <TransferForm />
          </div>
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            Transfers are instant and irreversible. Double-check the recipient before sending.
          </div>
        </div>

        <div className="neon-card">
          <h2 className="text-sm font-semibold text-white">Transfer history</h2>
          {transfers.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">No transfers yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-white/5">
              {transfers.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm text-slate-200">{t.description}</p>
                    <p className="font-mono text-[11px] text-slate-500">{dateTime(t.created_at)}</p>
                  </div>
                  <span className={`font-mono text-sm font-semibold ${t.type === "credit" ? "text-neon-lime" : "text-neon-pink"}`}>
                    {t.type === "credit" ? "+" : "-"}{money(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
