import { ArrowUpRight, Clock, Info, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { getPaymentMethods, methodDisplayName } from "@/lib/payment-methods";
import { getSettings, numSetting } from "@/lib/settings";
import { cancelWithdrawalAction } from "@/app/actions/wallet";
import { WithdrawForm } from "@/components/app/WithdrawForm";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";
import type { Withdrawal } from "@/lib/types";

export const metadata = { title: "Withdrawals" };
export const dynamic = "force-dynamic";

export default async function WithdrawalsPage() {
  const user = await requireUser();
  const [controls, methods, settings, res] = await Promise.all([
    getControls(),
    getPaymentMethods("withdrawal"),
    getSettings(),
    sql<Withdrawal>(
      `SELECT id, user_id, ref, method, address, amount::float8 AS amount, fee::float8 AS fee, status, created_at
       FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC`,
      [user.id],
    ),
  ]);
  const withdrawals = res.rows;
  const pendingTotal = withdrawals.filter((w) => w.status === "pending").reduce((s, w) => s + w.amount, 0);
  const paidTotal = withdrawals.filter((w) => w.status === "completed").reduce((s, w) => s + w.amount, 0);
  const labelFor = (slug: string) => methodDisplayName(methods.find((m) => m.slug === slug), slug);
  const globalFeePct = numSetting(settings, "withdraw_fee_pct", 1);

  return (
    <div className="space-y-6">
      {!controls.withdrawals_enabled && <PausedNotice feature="New withdrawals" />}
      <PageHeader
        eyebrow="Wallet"
        title="Withdrawals"
        description="Request a payout to your preferred withdrawal method. You'll be notified and emailed once your request is approved."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Available to withdraw" value={money(user.balance)} icon={Wallet} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" />
        <StatTile label="Paid out" value={money(paidTotal)} icon={ArrowUpRight} accent="text-brand-bright" />
        <StatTile label="Pending" value={money(pendingTotal)} icon={Clock} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)]">
        <Panel title="Request payout" subtitle="Choose a withdrawal method and destination." icon={Wallet}>
          <div className="mb-4 rounded-xl border border-neon-lime/20 bg-neon-lime/[0.06] px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Available balance</p>
            <p className="font-mono text-2xl font-bold text-neon-lime">{money(user.balance)}</p>
          </div>
          <WithdrawForm
            methods={methods.map((m) => ({
              slug: m.slug,
              name: m.name,
              network: m.network,
              details: m.details,
              instructions: m.instructions,
              min_amount: m.min_amount,
              max_amount: m.max_amount,
              fee_pct: m.fee_pct,
              icon: m.icon,
            }))}
            globalFeePct={globalFeePct}
          />
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            Withdrawals are reviewed by our operations team, usually within 24 hours. Declined requests are refunded in full.
          </div>
        </Panel>

        <Panel title="Withdrawal history" subtitle="All your payout requests and their current status." icon={Clock}>
          {withdrawals.length === 0 ? (
            <EmptyState icon={Wallet} title="No withdrawals yet" description="Your payout requests will appear here." />
          ) : (
            <div className="space-y-3">
              {withdrawals.map((w) => (
                <div key={w.id} className="rounded-xl border border-white/10 bg-black/30 p-4 transition hover:border-brand/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{w.ref}</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        {money(w.amount)} <span className="font-normal text-slate-400">· {labelFor(w.method)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${statusColor(w.status)}`}>{statusLabel(w.status)}</span>
                      {w.status === "pending" && (
                        <form action={cancelWithdrawalAction}>
                          <input type="hidden" name="id" value={w.id} />
                          <button type="submit" className="text-[11px] text-slate-400 hover:text-neon-red">Cancel</button>
                        </form>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="break-all font-mono">{w.address}</span>
                    <span className="font-mono">fee {money(w.fee)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
