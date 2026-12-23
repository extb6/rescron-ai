import { Info, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { methodLabel } from "@/lib/market";
import { cancelWithdrawalAction } from "@/app/actions/wallet";
import { WithdrawForm } from "@/components/app/WithdrawForm";
import type { Withdrawal } from "@/lib/types";

export const metadata = { title: "Withdrawals" };
export const dynamic = "force-dynamic";

export default async function WithdrawalsPage() {
  const user = await requireUser();
  const controls = await getControls();
  const res = await sql<Withdrawal>(
    `SELECT id, user_id, ref, method, address, amount::float8 AS amount, fee::float8 AS fee, status, created_at
     FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC`,
    [user.id],
  );
  const withdrawals = res.rows;
  const pendingTotal = withdrawals.filter((w) => w.status === "pending").reduce((s, w) => s + w.amount, 0);
  const paidTotal = withdrawals.filter((w) => w.status === "completed").reduce((s, w) => s + w.amount, 0);

  return (
    <div className="space-y-6">
      {!controls.withdrawals_enabled && <PausedNotice feature="New withdrawals" />}
      <div>
        <p className="eyebrow">Wallet</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Withdrawals</h1>
        <p className="mt-1 text-sm text-slate-400">Cash out profits and capital to your crypto wallet.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Wallet className="h-4 w-4 text-neon-violet" /> Request payout
          </h2>
          <div className="mt-2 rounded-xl border border-neon-lime/20 bg-neon-lime/5 px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Available to withdraw</p>
            <p className="font-mono text-2xl font-bold text-neon-lime">{money(user.balance)}</p>
          </div>
          <div className="mt-4">
            <WithdrawForm />
          </div>
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            Withdrawals are reviewed by our operations team, usually within 24 hours. Declined requests are refunded in full.
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Paid out</p>
              <p className="mt-1 font-mono text-lg font-bold text-white">{money(paidTotal)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Pending</p>
              <p className="mt-1 font-mono text-lg font-bold text-white">{money(pendingTotal)}</p>
            </div>
          </div>

          <div className="neon-card">
            <h2 className="text-sm font-semibold text-white">Withdrawal history</h2>
            {withdrawals.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">No withdrawals yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {withdrawals.map((w) => (
                  <div key={w.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-slate-400">{w.ref}</p>
                        <p className="mt-0.5 text-sm font-semibold text-white">
                          {money(w.amount)} <span className="font-normal text-slate-400">· {methodLabel(w.method)}</span>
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
          </div>
        </div>
      </div>
    </div>
  );
}
