import { ArrowDownToLine, Check, Clock, CreditCard, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { getPaymentMethods, methodDisplayName } from "@/lib/payment-methods";
import { cancelDepositAction } from "@/app/actions/wallet";
import { DepositForm } from "@/components/app/DepositForm";
import { qrDataUrl } from "@/lib/qr";
import { EmptyState, Panel, StatTile } from "@/components/ui/DashboardUI";
import type { Deposit } from "@/lib/types";

export const metadata = { title: "Deposits" };
export const dynamic = "force-dynamic";

export default async function DepositsPage() {
  const user = await requireUser();
  const [controls, methods, res] = await Promise.all([
    getControls(),
    getPaymentMethods("deposit"),
    sql<Deposit>(
      `SELECT id, user_id, ref, method, amount::float8 AS amount, fee::float8 AS fee, status, address, created_at
       FROM deposits WHERE user_id = $1 ORDER BY created_at DESC`,
      [user.id],
    ),
  ]);
  const deposits = res.rows;
  const pending = deposits.filter((d) => d.status === "pending");
  const completedTotal = deposits.filter((d) => d.status === "completed").reduce((s, d) => s + d.amount, 0);
  const labelFor = (slug: string) => methodDisplayName(methods.find((m) => m.slug === slug), slug);
  const qrBySlug = Object.fromEntries(
    await Promise.all(
      methods
        .filter((m) => m.category === "crypto" && m.details)
        .map(async (m) => [m.slug, await qrDataUrl(m.details)] as const),
    ),
  );
  const minDeposit = Math.min(...methods.map((m) => m.min_amount), 10);

  return (
    <div className="space-y-6">
      {!controls.deposits_enabled && <PausedNotice feature="New deposits" />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total deposited" value={money(completedTotal)} icon={ArrowDownToLine} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" />
        <StatTile label="Pending" value={String(pending.length)} icon={Clock} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" />
        <StatTile label="Min deposit" value={money(minDeposit)} icon={CreditCard} accent="text-brand-bright" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)]">
        <Panel title="New deposit" subtitle="Select a deposit method and follow the details below." icon={CreditCard}>
          <DepositForm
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
              qr: qrBySlug[m.slug] ?? "",
            }))}
          />
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            After creating a deposit, send the exact amount to the details shown. You&apos;ll be notified and emailed once it is approved.
          </div>
        </Panel>

        <Panel title="Deposit history" subtitle="All your deposit requests and their current status." icon={Clock}>
          {deposits.length === 0 ? (
            <EmptyState icon={ArrowDownToLine} title="No deposits yet" description="Create your first deposit to start funding your account." />
          ) : (
            <div className="space-y-3">
              {deposits.map((d) => (
                <div key={d.id} className="rounded-xl border border-white/10 bg-black/30 p-4 transition hover:border-brand/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{d.ref}</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        {money(d.amount)} <span className="font-normal text-slate-400">· {labelFor(d.method)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${statusColor(d.status)}`}>{statusLabel(d.status)}</span>
                      {d.status === "pending" && (
                        <form action={cancelDepositAction}>
                          <input type="hidden" name="id" value={d.id} />
                          <button type="submit" className="text-[11px] text-slate-400 hover:text-neon-red">Cancel</button>
                        </form>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                    <span className="break-all font-mono text-[11px] text-slate-400">{d.address}</span>
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">
                      <Check className="h-3 w-3" /> Deposit details
                    </span>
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
