import { ArrowDownToLine, ArrowUpRight, Receipt } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { dateTime, money, statusColor } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export const metadata = { title: "Transactions" };
export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const user = await requireUser();
  const res = await sql<Transaction>(
    `SELECT id, user_id, type, amount::float8 AS amount, description, status, created_at
     FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [user.id],
  );
  const txs = res.rows;
  const credits = txs.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const debits = txs.filter((t) => t.type === "debit").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Ledger</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Transactions</h1>
        <p className="mt-1 text-sm text-slate-400">Every credit and debit on your account, in one place.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="neon-card">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">Total credits</p>
          <p className="mt-2 font-mono text-2xl font-bold text-neon-lime">+{money(credits)}</p>
        </div>
        <div className="neon-card">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">Total debits</p>
          <p className="mt-2 font-mono text-2xl font-bold text-neon-pink">-{money(debits)}</p>
        </div>
        <div className="neon-card">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">Entries</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white">{txs.length}</p>
        </div>
      </div>

      <div className="neon-card">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Receipt className="h-4 w-4 text-neon-cyan" /> Transaction history
        </h2>
        {txs.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">No transactions yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Type</th>
                  <th className="py-2.5 font-medium">Description</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Date</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="py-3">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg border ${t.type === "credit" ? "border-neon-lime/25 bg-neon-lime/10 text-neon-lime" : "border-neon-pink/25 bg-neon-pink/10 text-neon-pink"}`}>
                        {t.type === "credit" ? <ArrowDownToLine className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                      </span>
                    </td>
                    <td className="py-3 text-slate-200">{t.description}</td>
                    <td className="py-3"><span className={`badge ${statusColor(t.status)}`}>{t.status}</span></td>
                    <td className="py-3 text-right font-mono text-xs text-slate-400">{dateTime(t.created_at)}</td>
                    <td className={`py-3 text-right font-mono font-semibold ${t.type === "credit" ? "text-neon-lime" : "text-neon-pink"}`}>
                      {t.type === "credit" ? "+" : "-"}{money(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
