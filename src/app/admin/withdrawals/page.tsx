import Link from "next/link";
import { ArrowUpRight, Check, Clock, Wallet, X } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { getPaymentMethods, paymentMethodLabel } from "@/lib/payment-methods";
import {
  approveWithdrawalAction,
  cancelWithdrawalAdminAction,
  rejectWithdrawalAction,
} from "@/app/actions/admin";
import { PaymentMethodManager } from "@/components/admin/PaymentMethodManager";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";
import type { Withdrawal } from "@/lib/types";

export const metadata = { title: "Admin · Withdrawals" };
export const dynamic = "force-dynamic";

export default async function AdminWithdrawalsPage() {
  await requireAdmin();
  const [methods, wdrRes, statsRes] = await Promise.all([
    getPaymentMethods("withdrawal", true),
    sql<Withdrawal>(
      `SELECT w.id, w.user_id, w.ref, w.method, w.address, w.amount::float8 AS amount,
              w.fee::float8 AS fee, w.status, w.created_at, u.email AS user_email, u.name AS user_name
       FROM withdrawals w JOIN users u ON u.id = w.user_id
       ORDER BY CASE WHEN w.status = 'pending' THEN 0 ELSE 1 END, w.created_at DESC LIMIT 60`,
    ),
    sql<{ pending: number; pending_amount: string; completed: number; completed_amount: string; fees: string }>(
      `SELECT
        (SELECT COUNT(*)::int FROM withdrawals WHERE status = 'pending') AS pending,
        (SELECT COALESCE(SUM(amount),0)::text FROM withdrawals WHERE status = 'pending') AS pending_amount,
        (SELECT COUNT(*)::int FROM withdrawals WHERE status = 'completed') AS completed,
        (SELECT COALESCE(SUM(amount),0)::text FROM withdrawals WHERE status = 'completed') AS completed_amount,
        (SELECT COALESCE(SUM(fee),0)::text FROM withdrawals) AS fees`,
    ),
  ]);
  const stats = statsRes.rows[0];
  const labels: Record<string, string> = Object.fromEntries(await Promise.all(methods.map(async (m) => [m.slug, await paymentMethodLabel("withdrawal", m.slug)])));
  const labelFor = (slug: string) => labels[slug] || slug;
  const pending = wdrRes.rows.filter((w) => w.status === "pending");
  const recent = wdrRes.rows.filter((w) => w.status !== "pending");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payout operations"
        title="Withdrawals"
        description="Configure crypto, bank withdrawal and bank transfer payout options, then review pending requests. Users only see the clean withdrawal method name."
        actions={
          <Link href="/admin/deposits" className="btn-ghost px-4 py-2.5 text-xs">
            Deposit methods <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Pending payouts" value={stats.pending} icon={Clock} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" />
        <StatTile label="Pending value" value={money(Number(stats.pending_amount))} icon={Wallet} accent="text-neon-pink" ring="border-neon-pink/25 bg-neon-pink/10" />
        <StatTile label="Completed payouts" value={stats.completed} icon={Check} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" />
        <StatTile label="Total paid" value={money(Number(stats.completed_amount))} icon={ArrowUpRight} accent="text-brand-bright" />
        <StatTile label="Fees collected" value={money(Number(stats.fees))} icon={Wallet} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" />
      </div>

      <Panel
        title="Pending withdrawal review"
        subtitle="Verify the destination before approving. Declined or cancelled requests are refunded in full."
        icon={Clock}
      >
        {pending.length === 0 ? (
          <EmptyState icon={Check} title="No withdrawals awaiting review" description="Payout requests from users will appear here." />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {pending.map((w) => (
              <div key={w.id} className="rounded-2xl border border-neon-pink/20 bg-neon-pink/[0.04] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-400">{w.ref} · {w.user_email}</p>
                    <p className="mt-1 text-base font-semibold text-white">{money(w.amount)}</p>
                    <p className="text-xs text-slate-400">
                      {labelFor(w.method)} · fee {money(w.fee)}
                    </p>
                  </div>
                  <span className={`badge ${statusColor(w.status)}`}>{statusLabel(w.status)}</span>
                </div>
                <p className="mt-3 break-all rounded-lg border border-white/5 bg-black/30 px-3 py-2 font-mono text-[10px] text-slate-400">
                  {w.address}
                </p>
                <div className="mt-3 space-y-2">
                  <input
                    name="note"
                    form={`wdr-${w.id}`}
                    placeholder="Review note (included in the confirmation email)"
                    className="input py-2 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <form id={`wdr-${w.id}`} action={approveWithdrawalAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <button type="submit" className="btn-primary px-3 py-2 text-xs"><Check className="h-3.5 w-3.5" /> Approve</button>
                    </form>
                    <form action={rejectWithdrawalAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <button type="submit" className="btn-danger px-3 py-2 text-xs"><X className="h-3.5 w-3.5" /> Decline</button>
                    </form>
                    <form action={cancelWithdrawalAdminAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Withdrawal method setup" subtitle="Crypto, bank withdrawal and bank transfer options with per-method limits, fees and instant processing.">
        <PaymentMethodManager direction="withdrawal" methods={methods} />
      </Panel>

      <Panel title="Recent payout history" subtitle="Latest processed payouts across all members.">
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">No processed withdrawals yet.</p>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Reference</th>
                  <th className="py-2.5 font-medium">Member</th>
                  <th className="py-2.5 font-medium">Method</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                  <th className="py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.slice(0, 25).map((w) => (
                  <tr key={w.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 font-mono text-xs text-slate-400">{w.ref}</td>
                    <td className="py-3 text-xs text-slate-300">{w.user_email}</td>
                    <td className="py-3 text-xs text-slate-300">{labelFor(w.method)}</td>
                    <td className="py-3 text-right font-mono text-xs text-white">{money(w.amount)}</td>
                    <td className="py-3 text-right"><span className={`badge ${statusColor(w.status)}`}>{statusLabel(w.status)}</span></td>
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
