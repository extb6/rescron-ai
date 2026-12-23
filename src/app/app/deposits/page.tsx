import { Copy, CreditCard, Info } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { methodLabel } from "@/lib/market";
import { cancelDepositAction } from "@/app/actions/wallet";
import { DepositForm } from "@/components/app/DepositForm";
import type { Deposit } from "@/lib/types";

export const metadata = { title: "Deposits" };
export const dynamic = "force-dynamic";

export default async function DepositsPage() {
  const user = await requireUser();
  const controls = await getControls();
  const res = await sql<Deposit>(
    `SELECT id, user_id, ref, method, amount::float8 AS amount, fee::float8 AS fee, status, address, created_at
     FROM deposits WHERE user_id = $1 ORDER BY created_at DESC`,
    [user.id],
  );
  const deposits = res.rows;
  const pending = deposits.filter((d) => d.status === "pending");
  const completedTotal = deposits.filter((d) => d.status === "completed").reduce((s, d) => s + d.amount, 0);

  return (
    <div className="space-y-6">
      {!controls.deposits_enabled && <PausedNotice feature="New deposits" />}
      <div>
        <p className="eyebrow">Wallet</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Deposits</h1>
        <p className="mt-1 text-sm text-slate-400">Fund your account with crypto. Deposits are confirmed after network review.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <div className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <CreditCard className="h-4 w-4 text-neon-cyan" /> New deposit
          </h2>
          <div className="mt-4">
            <DepositForm />
          </div>
          <div className="mt-5 flex gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neon-amber" />
            After creating a deposit, send the exact amount to the generated address. You&apos;ll be notified and emailed once it is approved.
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Total deposited", money(completedTotal)],
              ["Pending", String(pending.length)],
              ["Min deposit", "$10"],
            ].map(([l, v]) => (
              <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">{l}</p>
                <p className="mt-1 font-mono text-lg font-bold text-white">{v}</p>
              </div>
            ))}
          </div>

          <div className="neon-card">
            <h2 className="text-sm font-semibold text-white">Deposit history</h2>
            {deposits.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">No deposits yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {deposits.map((d) => (
                  <div key={d.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-slate-400">{d.ref}</p>
                        <p className="mt-0.5 text-sm font-semibold text-white">
                          {money(d.amount)} <span className="font-normal text-slate-400">· {methodLabel(d.method)}</span>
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
                        <Copy className="h-3 w-3" /> Wallet address
                      </span>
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
