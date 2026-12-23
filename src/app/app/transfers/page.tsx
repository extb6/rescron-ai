import { ArrowLeftRight, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { getSettings, numSetting } from "@/lib/settings";
import { money } from "@/lib/format";
import { TransferForm } from "@/components/app/TransferForm";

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
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">P2P transfers</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Internal Transfers</h1>
        <p className="mt-1 text-sm text-slate-400">Send funds instantly to another Rescron AI trader account.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Transfer fee", `${feePct}% + ${money(feeFixed)}`],
          ["Per transfer", `${money(min)} – ${money(max)}`],
          ["24-hour limit", money(dailyLimit)],
        ].map(([l, v]) => (
          <div key={l} className="stat-tile neon-card p-4">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{l}</p>
            <p className="mt-1 font-mono text-lg font-bold text-white num">{v}</p>
          </div>
        ))}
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
            <p className="mt-5 text-sm text-slate-500">No transfers yet.</p>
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
