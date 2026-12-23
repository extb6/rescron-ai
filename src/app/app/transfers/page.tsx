import { ArrowLeftRight, Gauge, Info, Percent } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { getSettings, numSetting } from "@/lib/settings";
import { money } from "@/lib/format";
import { TransferForm } from "@/components/app/TransferForm";
import { EmptyState, StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Transfers" };
export const dynamic = "force-dynamic";

export default async function TransfersPage() {
  const user = await requireUser();
  const controls = await getControls();
  const [settings, res] = await Promise.all([
    getSettings(),
    sql<{ id: number; type: string; amount: number; description: string }>(
      `SELECT id, type, amount::float8 AS amount, description
       FROM transactions
       WHERE user_id = $1 AND description ILIKE 'Transfer %'
       ORDER BY id DESC LIMIT 30`,
      [user.id],
    ),
  ]);
  const transfers = res.rows;
  const feePct = numSetting(settings, "transfer_fee_pct", 1);
  const feeFixed = numSetting(settings, "transfer_fee_fixed", 0);
  const min = numSetting(settings, "transfer_min", 10);
  const max = numSetting(settings, "transfer_max", 10000);
  const dailyLimit = numSetting(settings, "transfer_daily_limit", 50000);

  return (
    <div className="space-y-6">
      {!controls.transfers_enabled && <PausedNotice feature="Internal transfers" />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Transfer fee" value={`${feePct}% + ${money(feeFixed)}`} icon={Percent} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" sub="Per transfer" />
        <StatTile label="Per transfer" value={`${money(min)} – ${money(max)}`} icon={ArrowLeftRight} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="Minimum to maximum" />
        <StatTile label="24-hour limit" value={money(dailyLimit)} icon={Gauge} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Rolling window" />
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
            <TransferForm feePct={feePct} feeFixed={feeFixed} min={min} max={max} dailyLimit={dailyLimit} />
          </div>
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            Transfers are instant and irreversible. Both you and the recipient receive a notification and email.
          </div>
        </div>

        <div className="neon-card">
          <h2 className="text-sm font-semibold text-white">Transfer history</h2>
          {transfers.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={ArrowLeftRight} title="No transfers yet" description="Send funds to another member and the transfer will appear here." />
            </div>
          ) : (
            <div className="mt-4 divide-y divide-white/5">
              {transfers.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <p className="text-sm text-slate-200">{t.description}</p>
                  <span className={`shrink-0 font-mono text-sm font-semibold ${t.type === "credit" ? "text-neon-lime" : "text-neon-pink"}`}>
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
