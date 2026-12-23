import { ArrowDownToLine, ArrowUpRight, Receipt } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { EmptyState, StatTile } from "@/components/ui/DashboardUI";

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
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total credits" value={`+${money(credits)}`} icon={ArrowDownToLine} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Money in" />
        <StatTile label="Total debits" value={`-${money(debits)}`} icon={ArrowUpRight} accent="text-neon-pink" ring="border-neon-pink/25 bg-neon-pink/10" sub="Money out" />
        <StatTile label="Entries" value={txs.length} icon={Receipt} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="Last 100 records" />
      </div>

      <div className="neon-card">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Receipt className="h-4 w-4 text-neon-cyan" /> Transaction history
        </h2>
        {txs.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={Receipt} title="No transactions yet" description="Deposits, payouts and trades will show up here as soon as they happen." />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Type</th>
                  <th className="py-2.5 font-medium">Description</th>
                  <th className="py-2.5 font-medium">Status</th>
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
                    <td className="py-3"><span className={`badge ${statusColor(t.status)}`}>{statusLabel(t.status)}</span></td>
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
