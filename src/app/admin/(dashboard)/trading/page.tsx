import { CandlestickChart, CircleDollarSign, Layers, TrendingUp } from "lucide-react";
import { getAllOpenPositions } from "@/lib/trade";
import { sql } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import { forceClosePositionAction } from "@/app/actions/admin";

export const metadata = { title: "Admin · Trading desk" };
export const dynamic = "force-dynamic";

export default async function AdminTradingPage() {
  const [positions, closedRes] = await Promise.all([
    getAllOpenPositions(),
    sql<{ count: number; realized: number }>(
      `SELECT COUNT(*)::int AS count, COALESCE(SUM(realized_pnl),0)::float8 AS realized
       FROM positions WHERE status <> 'open' AND closed_at >= NOW() - INTERVAL '24 hours'`,
    ),
  ]);

  const notional = positions.reduce((sum, p) => sum + p.value, 0);
  const margin = positions.reduce((sum, p) => sum + Number(p.margin), 0);
  const unrealized = positions.reduce((sum, p) => sum + p.unrealized_pnl, 0);
  const closed = closedRes.rows[0] ?? { count: 0, realized: 0 };

  const cards = [
    { label: "Open positions", value: String(positions.length), sub: "Across all users", icon: CandlestickChart },
    { label: "Notional exposure", value: money(notional, { compact: true }), sub: "Sum of position value", icon: Layers },
    { label: "Margin locked", value: money(margin), sub: "Client collateral", icon: CircleDollarSign },
    { label: "Unrealized P&L", value: `${unrealized >= 0 ? "+" : "−"}${money(Math.abs(unrealized))}`, sub: `${closed.count} closed in 24h · ${closed.realized >= 0 ? "+" : "−"}${money(Math.abs(closed.realized))}`, icon: TrendingUp },
  ];

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Trading desk</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Open positions</h1>
        <p className="mt-1 text-sm text-slate-400">
          Monitor live client exposure and force-close positions at the current mark price.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="stat-tile neon-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{c.label}</p>
              <c.icon className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <p className="num mt-2 font-mono text-xl font-bold text-white">{c.value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{c.sub}</p>
          </div>
        ))}
      </div>

      <section className="neon-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-semibold text-white">Live book</h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Marked to simulated feed</span>
        </div>
        {positions.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No open positions across the platform.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Market</th>
                  <th className="px-3 py-3 font-medium">Side</th>
                  <th className="px-3 py-3 text-right font-medium">Leverage</th>
                  <th className="px-3 py-3 text-right font-medium">Notional</th>
                  <th className="px-3 py-3 text-right font-medium">Entry</th>
                  <th className="px-3 py-3 text-right font-medium">Mark</th>
                  <th className="px-3 py-3 text-right font-medium">Margin</th>
                  <th className="px-3 py-3 text-right font-medium">Unrealized</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p) => (
                  <tr key={p.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <p className="font-medium text-white">{p.user_name}</p>
                      <p className="text-[10px] text-slate-500">{p.user_email}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-white">{p.symbol}</p>
                      <p className="text-[10px] text-slate-500">
                        {p.product} · {shortDate(p.opened_at)}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          p.side === "long" ? "bg-up/10 text-up" : "bg-down/10 text-down"
                        }`}
                      >
                        {p.side}
                      </span>
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">{Number(p.leverage)}x</td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-200">{money(p.value)}</td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">
                      {p.entry_price.toLocaleString("en-US", { maximumFractionDigits: p.decimals })}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-100">
                      {p.price.toLocaleString("en-US", { maximumFractionDigits: p.decimals })}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">{money(Number(p.margin))}</td>
                    <td className={`num px-3 py-3 text-right font-mono font-semibold ${p.unrealized_pnl >= 0 ? "text-up" : "text-down"}`}>
                      {p.unrealized_pnl >= 0 ? "+" : "−"}
                      {money(Math.abs(p.unrealized_pnl))}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <form action={forceClosePositionAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className="btn-danger px-2.5 py-1.5 text-[11px]">
                          Force close
                        </button>
                      </form>
                    </td>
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
