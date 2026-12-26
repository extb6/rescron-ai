import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Receipt } from "lucide-react";
import { sql } from "@/lib/db";
import { money, dateTime } from "@/lib/format";
import { PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Admin · Transactions" };
export const dynamic = "force-dynamic";

type TxRow = {
  id: number;
  type: string;
  amount: number;
  description: string;
  status: string;
  created_at: string;
  user_name: string;
  user_email: string;
};

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const filter = type === "credit" || type === "debit" ? type : "";

  const [rowsRes, statsRes] = await Promise.all([
    sql<TxRow>(
      `SELECT t.id, t.type, t.amount::float8 AS amount, t.description, t.status, t.created_at,
              u.name AS user_name, u.email AS user_email
       FROM transactions t JOIN users u ON u.id = t.user_id
       ${filter ? "WHERE t.type = $1" : ""}
       ORDER BY t.created_at DESC LIMIT 300`,
      filter ? [filter] : [],
    ),
    sql<{ total: number; credits: number; debits: number; credit_total: number; debit_total: number }>(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE type = 'credit')::int AS credits,
         COUNT(*) FILTER (WHERE type = 'debit')::int AS debits,
         COALESCE(SUM(amount) FILTER (WHERE type = 'credit'),0)::float8 AS credit_total,
         COALESCE(SUM(amount) FILTER (WHERE type = 'debit'),0)::float8 AS debit_total
       FROM transactions`,
    ),
  ]);

  const rows = rowsRes.rows;
  const stats = statsRes.rows[0] ?? { total: 0, credits: 0, debits: 0, credit_total: 0, debit_total: 0 };

  const tabs = [
    { key: "", label: "All transactions" },
    { key: "credit", label: "Credits" },
    { key: "debit", label: "Debits" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ledger"
        title="Transactions"
        description="Every wallet movement recorded across the platform — deposits, withdrawals, plan payouts, trades and transfers."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Transactions" value={stats.total} icon={Receipt} accent="text-brand-bright" ring="border-brand/20 bg-brand/10" />
        <StatTile label="Credits" value={stats.credits} icon={ArrowDownLeft} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub={money(stats.credit_total)} />
        <StatTile label="Debits" value={stats.debits} icon={ArrowUpRight} accent="text-neon-red" ring="border-neon-red/25 bg-neon-red/10" sub={money(stats.debit_total)} />
        <StatTile label="Net flow" value={money(stats.credit_total - stats.debit_total)} icon={Receipt} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" />
      </div>

      <Panel title="Transaction ledger" subtitle="Latest 300 entries." icon={Receipt}>
        <div className="mb-4 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <Link
                key={t.key || "all"}
                href={t.key ? `/admin/transactions?type=${t.key}` : "/admin/transactions"}
                className={`rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                  active
                    ? "border-brand/40 bg-brand/15 text-brand-bright"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        {rows.length === 0 ? (
          <p className="px-4 py-12 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
            No records found
          </p>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="adm-table w-full text-left" style={{ minWidth: 720 }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>
                      <p className="font-medium text-white">{t.user_name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{t.user_email}</p>
                    </td>
                    <td>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] ${
                          t.type === "credit"
                            ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                            : "border-rose-400/25 bg-rose-400/10 text-rose-300"
                        }`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className="font-mono font-semibold text-white">{money(t.amount)}</td>
                    <td className="max-w-[360px] truncate">{t.description}</td>
                    <td className="font-mono text-[11px] text-slate-500">{dateTime(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
