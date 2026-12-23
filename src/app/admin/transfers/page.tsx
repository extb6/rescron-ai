import Link from "next/link";
import { ArrowLeftRight, SlidersHorizontal } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getSettings, numSetting } from "@/lib/settings";
import { money, shortDate } from "@/lib/format";

export const metadata = { title: "Admin · Transfers" };
export const dynamic = "force-dynamic";

export default async function AdminTransfersPage() {
  await requireAdmin();
  const [res, settings] = await Promise.all([
    sql<{
      id: number; amount: number; fee: number; note: string; created_at: string;
      sender_name: string; sender_username: string; sender_email: string;
      recipient_name: string; recipient_username: string; recipient_email: string;
    }>(
      `SELECT t.id, t.amount::float8 AS amount, t.fee::float8 AS fee, t.note, t.created_at,
              s.name AS sender_name, s.username AS sender_username, s.email AS sender_email,
              r.name AS recipient_name, r.username AS recipient_username, r.email AS recipient_email
       FROM transfers t
       JOIN users s ON s.id = t.sender_id
       JOIN users r ON r.id = t.recipient_id
       ORDER BY t.created_at DESC LIMIT 100`,
    ),
    getSettings(),
  ]);
  const transfers = res.rows;
  const volume = transfers.reduce((s, t) => s + t.amount, 0);
  const fees = transfers.reduce((s, t) => s + t.fee, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">Internal payments</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Funds transfers</h1>
          <p className="mt-1 text-sm text-slate-400">
            User-to-user transfers are limited to trader accounts and charged using your configured fee schedule.
          </p>
        </div>
        <Link href="/admin/settings#transfers" className="btn-primary shrink-0 px-4 py-2.5 text-xs">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Transfer fee &amp; limits
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Fee (%)", value: `${numSetting(settings, "transfer_fee_pct", 1)}%` },
          { label: "Fee (fixed)", value: money(numSetting(settings, "transfer_fee_fixed", 0)) },
          { label: "Min / max", value: `${money(numSetting(settings, "transfer_min", 10))} – ${money(numSetting(settings, "transfer_max", 10000))}` },
          { label: "24h limit", value: money(numSetting(settings, "transfer_daily_limit", 50000)) },
          { label: "Transfers", value: String(transfers.length) },
        ].map((s) => (
          <div key={s.label} className="stat-tile neon-card p-5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</p>
            <p className="mt-2 font-mono text-lg font-bold text-white num">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="stat-tile neon-card p-5">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Transfer volume</p>
          <p className="mt-2 font-mono text-2xl font-bold text-neon-lime num">{money(volume)}</p>
        </div>
        <div className="stat-tile neon-card p-5">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Fees collected</p>
          <p className="mt-2 font-mono text-2xl font-bold text-brand-bright num">{money(fees)}</p>
        </div>
        <div className="stat-tile neon-card p-5">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Transfer status</p>
          <p className="mt-2 text-sm font-semibold text-white">{settings.transfers_enabled === "false" ? "Paused for users" : "Enabled"}</p>
        </div>
      </div>

      <section className="neon-card min-w-0 overflow-hidden">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><ArrowLeftRight className="h-4 w-4 text-brand-bright" /> Transfer ledger</h2>
        {transfers.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">No internal transfers yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">From</th>
                  <th className="py-2.5 font-medium">To</th>
                  <th className="py-2.5 font-medium">Note</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                  <th className="py-2.5 text-right font-medium">Fee</th>
                  <th className="py-2.5 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((t) => (
                  <tr key={t.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3"><p className="text-white">@{t.sender_username}</p><p className="font-mono text-[10px] text-slate-500">{t.sender_email}</p></td>
                    <td className="py-3"><p className="text-white">@{t.recipient_username}</p><p className="font-mono text-[10px] text-slate-500">{t.recipient_email}</p></td>
                    <td className="py-3 text-slate-400">{t.note || "—"}</td>
                    <td className="py-3 text-right font-mono font-semibold text-neon-lime">{money(t.amount)}</td>
                    <td className="py-3 text-right font-mono text-slate-300">{money(t.fee)}</td>
                    <td className="py-3 text-right font-mono text-[10px] text-slate-500">{shortDate(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
