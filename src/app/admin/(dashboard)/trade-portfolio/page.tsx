import Link from "next/link";
import { Ban, CircleSlash, PauseCircle, PlayCircle, ShieldAlert, TrendingUp, Users } from "lucide-react";
import { sql } from "@/lib/db";
import { money } from "@/lib/format";
import { getPortfolioSettings, getAllPortfolioTrades, PORTFOLIO_TYPES } from "@/lib/portfolio";
import {
  adminEndTradeAction,
  adminReactivateTradeAction,
  adminSuspendTradeAction,
  toggleTradingBlockedAction,
} from "@/app/actions/portfolio";
import { savePortfolioSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";

export const metadata = { title: "Admin · Trade Portfolio" };
export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = { forex: "Forex", margin: "Margin", futures: "Futures" };

function statusBadge(status: string) {
  if (status === "active") return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
  if (status === "suspended") return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
  if (status === "completed") return "border-brand/30 bg-brand/10 text-brand-bright";
  return "border-neon-red/30 bg-neon-red/10 text-neon-red";
}

export default async function AdminTradePortfolioPage() {
  const [settings, trades, blockedRes, statsRes] = await Promise.all([
    getPortfolioSettings(),
    getAllPortfolioTrades(120),
    sql<{ id: number; name: string; username: string; email: string }>(
      "SELECT id, name, username, email FROM users WHERE trading_blocked = TRUE ORDER BY id DESC LIMIT 50",
    ),
    sql<{ open: number; suspended: number; staked: number; paid: number }>(
      `SELECT
         (SELECT COUNT(*)::int FROM portfolio_trades WHERE status = 'active') AS open,
         (SELECT COUNT(*)::int FROM portfolio_trades WHERE status = 'suspended') AS suspended,
         (SELECT COALESCE(SUM(amount),0)::float8 FROM portfolio_trades WHERE status IN ('active','suspended')) AS staked,
         (SELECT COALESCE(SUM(payout),0)::float8 FROM portfolio_trades WHERE status IN ('completed','ended')) AS paid`,
    ),
  ]);
  const stats = statsRes.rows[0] ?? { open: 0, suspended: 0, staked: 0, paid: 0 };

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Trade Portfolio desk</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Forex, Margin &amp; Futures accounts</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Configure activation thresholds, stake limits, durations and the platform fee. Each trade earns a hidden random
          return between 2% and 5% that accrues over its duration; at settlement the fee is deducted and principal plus
          profit is credited to the trader.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Open trades", value: String(stats.open), icon: TrendingUp, accent: "text-neon-lime" },
          { label: "Suspended trades", value: String(stats.suspended), icon: PauseCircle, accent: "text-neon-amber" },
          { label: "Staked in open trades", value: money(stats.staked), icon: ShieldAlert, accent: "text-brand-bright" },
          { label: "Paid out (lifetime)", value: money(stats.paid), icon: Users, accent: "text-neon-cyan" },
        ].map((s) => (
          <div key={s.label} className="neon-card p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className="mt-3 font-mono text-xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="neon-card max-w-4xl p-5 sm:p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Portfolio settings</h2>
        <div className="mt-4">
          <AdminForm action={savePortfolioSettingsAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="label">Platform fee (%)</span>
                <input name="portfolio_fee_pct" type="number" step="0.1" min="0" max="50" defaultValue={String(settings.feePct)} className="input font-mono" />
                <span className="mt-1 block text-[11px] text-slate-500">Deducted from payout at settlement.</span>
              </label>
              <label className="block">
                <span className="label">Minimum stake (USD)</span>
                <input name="portfolio_min_stake" type="number" step="1" min="1" defaultValue={String(settings.minStake)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Maximum stake (USD)</span>
                <input name="portfolio_max_stake" type="number" step="1" min="1" defaultValue={String(settings.maxStake)} className="input font-mono" />
              </label>
            </div>
            <label className="block">
              <span className="label">Trade durations (minutes, comma separated)</span>
              <input name="portfolio_durations" defaultValue={settings.durations.join(",")} className="input font-mono" placeholder="5,15,30,60,120,1440,4320,10080" />
              <span className="mt-1 block text-[11px] text-slate-500">Available in every terminal order ticket.</span>
            </label>
            <div className="grid gap-4 lg:grid-cols-3">
              {PORTFOLIO_TYPES.map((t) => {
                const cfg = settings.types[t.id];
                return (
                  <div key={t.id} className="rounded-2xl border border-white/10 bg-black/25 p-4">
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{t.tagline}</p>
                    <div className="mt-3 space-y-2">
                      <label className="block">
                        <span className="label">Min account balance (USD)</span>
                        <input name={`portfolio_${t.id}_min`} type="number" min="0" step="1" defaultValue={String(cfg.minAccount)} className="input py-2 text-xs font-mono" />
                      </label>
                      <label className="block">
                        <span className="label">Max leverage (×)</span>
                        <input name={`portfolio_${t.id}_leverage`} type="number" min="1" step="1" defaultValue={String(cfg.maxLeverage)} className="input py-2 text-xs font-mono" />
                      </label>
                      <CheckRow name={`portfolio_${t.id}_enabled`} label="Account type enabled" checked={cfg.enabled} />
                    </div>
                  </div>
                );
              })}
            </div>
          </AdminForm>
        </div>
      </section>

      {blockedRes.rows.length > 0 && (
        <section className="neon-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Ban className="h-4 w-4 text-neon-red" /> Trading-blocked users
          </h2>
          <p className="mt-1 text-xs text-slate-500">These accounts cannot open new portfolio trades until trading is restored.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {blockedRes.rows.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3 rounded-xl border border-neon-red/20 bg-neon-red/[0.04] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">{u.name} <span className="font-normal text-slate-500">@{u.username}</span></p>
                  <p className="truncate text-[10px] text-slate-500">{u.email}</p>
                </div>
                <form action={toggleTradingBlockedAction}>
                  <input type="hidden" name="user_id" value={u.id} />
                  <input type="hidden" name="blocked" value="false" />
                  <button type="submit" className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-2.5 py-1.5 text-[11px] font-semibold text-neon-lime hover:bg-neon-lime/20">
                    <PlayCircle className="h-3 w-3" /> Restore trading
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="neon-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-semibold text-white">Portfolio trades</h2>
          <span className="text-[11px] text-slate-500">Latest {trades.length} trades · manage trading block from User Management</span>
        </div>
        {trades.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No portfolio trades yet.</p>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="px-4 py-3 font-medium">Trader</th>
                  <th className="px-4 py-3 font-medium">Trade</th>
                  <th className="px-4 py-3 text-right font-medium">Stake</th>
                  <th className="px-4 py-3 text-right font-medium">Profit</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {trades.map((t) => {
                  const settled = t.status === "completed" || t.status === "ended";
                  return (
                    <tr key={t.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{t.user_name}</p>
                        <p className="truncate font-mono text-[10px] text-slate-500">{t.user_email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">
                          {t.symbol} <span className={t.side === "short" ? "text-neon-red" : "text-neon-lime"}>{t.side.toUpperCase()}</span>
                        </p>
                        <p className="text-[10px] text-slate-500">{TYPE_LABEL[t.trade_type] ?? t.trade_type} · {t.duration_minutes}m · fee {t.fee_pct}%</p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-200">{money(t.amount)}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        <span className="text-neon-lime">{settled ? `+${money(t.profit)}` : `~+${money(t.liveProfit)}`}</span>
                        <span className="block text-[10px] text-slate-500">payout {money(settled ? t.payout : t.livePayout)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-brand to-neon-violet" style={{ width: `${Math.round(t.progress * 100)}%` }} />
                        </div>
                        <p className="mt-1 font-mono text-[10px] text-slate-500">{Math.round(t.progress * 100)}%</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${statusBadge(t.status)}`}>{t.status}</span>
                        {t.admin_note && <p className="mt-1 max-w-[160px] text-[10px] text-slate-500">{t.admin_note}</p>}
                      </td>
                      <td className="px-4 py-3">
                        {t.status === "active" && (
                          <div className="flex flex-col items-end gap-1.5">
                            <form action={adminSuspendTradeAction} className="flex items-center gap-1">
                              <input type="hidden" name="id" value={t.id} />
                              <input name="note" placeholder="Note (optional)" className="input h-7 w-28 py-1 text-[10px]" />
                              <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-amber/30 bg-neon-amber/10 px-2 py-1.5 text-[10px] font-semibold text-neon-amber hover:bg-neon-amber/20">
                                <PauseCircle className="h-3 w-3" /> Suspend
                              </button>
                            </form>
                            <form action={adminEndTradeAction} className="flex items-center gap-1">
                              <input type="hidden" name="id" value={t.id} />
                              <input name="note" placeholder="Note (optional)" className="input h-7 w-28 py-1 text-[10px]" />
                              <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2 py-1.5 text-[10px] font-semibold text-neon-red hover:bg-neon-red/20">
                                <CircleSlash className="h-3 w-3" /> End trade
                              </button>
                            </form>
                          </div>
                        )}
                        {t.status === "suspended" && (
                          <div className="flex flex-col items-end gap-1.5">
                            <form action={adminReactivateTradeAction}>
                              <input type="hidden" name="id" value={t.id} />
                              <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-2 py-1.5 text-[10px] font-semibold text-neon-lime hover:bg-neon-lime/20">
                                <PlayCircle className="h-3 w-3" /> Reactivate
                              </button>
                            </form>
                            <form action={adminEndTradeAction} className="flex items-center gap-1">
                              <input type="hidden" name="id" value={t.id} />
                              <input name="note" placeholder="Note" className="input h-7 w-24 py-1 text-[10px]" />
                              <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2 py-1.5 text-[10px] font-semibold text-neon-red hover:bg-neon-red/20">
                                <CircleSlash className="h-3 w-3" /> End
                              </button>
                            </form>
                          </div>
                        )}
                        {settled && <span className="text-[10px] text-slate-600">Closed</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-center text-xs text-slate-500">
        To pause trading for a specific account, open <Link href="/admin/users" className="text-brand-bright hover:underline">User Management</Link> and use the user profile panel.
      </p>
    </div>
  );
}
