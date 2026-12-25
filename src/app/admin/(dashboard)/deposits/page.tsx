import Link from "next/link";
import { ArrowUpRight, Check, Clock, CreditCard, X } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { getPaymentMethods, paymentMethodLabel } from "@/lib/payment-methods";
import {
  approveDepositAction,
  cancelDepositAdminAction,
  rejectDepositAction,
} from "@/app/actions/admin";
import { PaymentMethodManager } from "@/components/admin/PaymentMethodManager";
import { qrDataUrl } from "@/lib/qr";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";
import type { Deposit } from "@/lib/types";

export const metadata = { title: "Admin · Deposits" };
export const dynamic = "force-dynamic";

export default async function AdminDepositsPage() {
  await requireAdmin();
  const [methods, depRes, statsRes] = await Promise.all([
    getPaymentMethods("deposit", true),
    sql<Deposit>(
      `SELECT d.id, d.user_id, d.ref, d.method, d.amount::float8 AS amount, d.fee::float8 AS fee,
              d.status, d.address, d.created_at, u.email AS user_email, u.name AS user_name
       FROM deposits d JOIN users u ON u.id = d.user_id
       ORDER BY CASE WHEN d.status = 'pending' THEN 0 ELSE 1 END, d.created_at DESC LIMIT 60`,
    ),
    sql<{ pending: number; pending_amount: string; completed: number; completed_amount: string }>(
      `SELECT
        (SELECT COUNT(*)::int FROM deposits WHERE status = 'pending') AS pending,
        (SELECT COALESCE(SUM(amount),0)::text FROM deposits WHERE status = 'pending') AS pending_amount,
        (SELECT COUNT(*)::int FROM deposits WHERE status = 'completed') AS completed,
        (SELECT COALESCE(SUM(amount),0)::text FROM deposits WHERE status = 'completed') AS completed_amount`,
    ),
  ]);
  const stats = statsRes.rows[0];
  const methodsWithQr = await Promise.all(
    methods.map(async (m) => ({
      ...m,
      qr: m.category === "crypto" && m.details ? await qrDataUrl(m.details) : "",
    })),
  );
  const labels: Record<string, string> = Object.fromEntries(await Promise.all(methods.map(async (m) => [m.slug, await paymentMethodLabel("deposit", m.slug)])));
  const labelFor = (slug: string) => labels[slug] || slug;
  const pending = depRes.rows.filter((d) => d.status === "pending");
  const recent = depRes.rows.filter((d) => d.status !== "pending");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payment operations"
        title="Deposits"
        description="Create crypto and bank deposit methods, set limits and fees, and review incoming deposit requests. Users only ever see the clean deposit method name."
        actions={
          <Link href="/admin/withdrawals" className="btn-ghost px-4 py-2.5 text-xs">
            Withdrawal methods <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Pending requests" value={stats.pending} icon={Clock} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" />
        <StatTile label="Pending value" value={money(Number(stats.pending_amount))} icon={CreditCard} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" />
        <StatTile label="Completed deposits" value={stats.completed} icon={Check} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" />
        <StatTile label="Total confirmed" value={money(Number(stats.completed_amount))} icon={ArrowUpRight} accent="text-brand-bright" />
        <StatTile label="Active deposit methods" value={methods.filter((m) => m.status).length} icon={CreditCard} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" />
      </div>

      <Panel
        title="Pending deposit review"
        subtitle="Leave the review note blank to use the method name as the transaction description."
        icon={Clock}
      >
        {pending.length === 0 ? (
          <EmptyState icon={Check} title="No deposits awaiting review" description="New requests from users will appear here for approval." />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {pending.map((d) => (
              <div key={d.id} className="rounded-2xl border border-neon-amber/20 bg-neon-amber/[0.04] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-slate-400">{d.ref} · {d.user_email}</p>
                    <p className="mt-1 text-base font-semibold text-white">{money(d.amount)}</p>
                    <p className="text-xs text-slate-400">{labelFor(d.method)}</p>
                  </div>
                  <span className={`badge ${statusColor(d.status)}`}>{statusLabel(d.status)}</span>
                </div>
                <p className="mt-3 break-all rounded-lg border border-white/5 bg-black/30 px-3 py-2 font-mono text-[10px] text-slate-400">
                  {d.address}
                </p>
                <div className="mt-3 space-y-2">
                  <input
                    name="note"
                    form={`dep-${d.id}`}
                    placeholder="Review note (shown as the credit description, e.g. Deposit)"
                    className="input py-2 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <form id={`dep-${d.id}`} action={approveDepositAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <button type="submit" className="btn-primary px-3 py-2 text-xs"><Check className="h-3.5 w-3.5" /> Approve</button>
                    </form>
                    <form action={rejectDepositAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <button type="submit" className="btn-danger px-3 py-2 text-xs"><X className="h-3.5 w-3.5" /> Decline</button>
                    </form>
                    <form action={cancelDepositAdminAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Deposit method setup" subtitle="Crypto and bank options with per-method limits, fees, instructions and instant processing.">
        <PaymentMethodManager direction="deposit" methods={methodsWithQr} />
      </Panel>

      <Panel title="Recent deposit history" subtitle="Latest processed requests across all members.">
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">No processed deposits yet.</p>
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
                {recent.slice(0, 25).map((d) => (
                  <tr key={d.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 font-mono text-xs text-slate-400">{d.ref}</td>
                    <td className="py-3 text-xs text-slate-300">{d.user_email}</td>
                    <td className="py-3 text-xs text-slate-300">{labelFor(d.method)}</td>
                    <td className="py-3 text-right font-mono text-xs text-neon-lime">{money(d.amount)}</td>
                    <td className="py-3 text-right"><span className={`badge ${statusColor(d.status)}`}>{statusLabel(d.status)}</span></td>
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
