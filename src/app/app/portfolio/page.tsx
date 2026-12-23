import Link from "next/link";
import { ArrowUpRight, CandlestickChart, PieChart, TrendingUp, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserPositions } from "@/lib/trade";
import { CATEGORY_META, type Category } from "@/lib/instruments";
import { money, pct, shortDate } from "@/lib/format";

export const metadata = { title: "Portfolio" };
export const dynamic = "force-dynamic";

const CAT_COLORS: Record<string, string> = {
  Stocks: "#5ba8ff",
  ETFs: "#22d3ee",
  Bonds: "#a3e635",
  Commodities: "#fbbf24",
  Crypto: "#a855f7",
  Forex: "#2dd4a7",
  Futures: "#f472b6",
};

export default async function PortfolioPage() {
  const user = await requireUser();
  const all = await getUserPositions(user.id, "all");
  const open = all.filter((p) => p.status === "open");
  const closed = all.filter((p) => p.status !== "open");

  const marginUsed = open.reduce((sum, p) => sum + Number(p.margin), 0);
  const unrealized = open.reduce((sum, p) => sum + Number(p.unrealized_pnl), 0);
  const realized = closed.reduce((sum, p) => sum + Number(p.realized_pnl ?? 0), 0);
  const wins = closed.filter((p) => Number(p.realized_pnl ?? 0) > 0).length;
  const winRate = closed.length > 0 ? (wins / closed.length) * 100 : 0;
  const equity = Number(user.balance) + marginUsed + unrealized;

  const byCategory = new Map<string, { margin: number; pnl: number; count: number }>();
  for (const p of open) {
    const entry = byCategory.get(p.category) ?? { margin: 0, pnl: 0, count: 0 };
    entry.margin += Number(p.margin);
    entry.pnl += Number(p.unrealized_pnl);
    entry.count += 1;
    byCategory.set(p.category, entry);
  }
  const allocation = [...byCategory.entries()].sort((a, b) => b[1].margin - a[1].margin);
  const totalAlloc = allocation.reduce((sum, [, v]) => sum + v.margin, 0) || 1;

  const cards = [
    { label: "Account value", value: money(equity), sub: "Cash + margin + unrealized", icon: Wallet, tone: "text-white" },
    { label: "Available cash", value: money(Number(user.balance)), sub: "Ready to deploy", icon: PieChart, tone: "text-white" },
    { label: "Unrealized P&L", value: `${unrealized >= 0 ? "+" : "−"}${money(Math.abs(unrealized))}`, sub: `${open.length} open position${open.length === 1 ? "" : "s"}`, icon: TrendingUp, tone: unrealized >= 0 ? "text-up" : "text-down" },
    { label: "Realized P&L", value: `${realized >= 0 ? "+" : "−"}${money(Math.abs(realized))}`, sub: `${winRate.toFixed(0)}% win rate · ${closed.length} closed`, icon: CandlestickChart, tone: realized >= 0 ? "text-up" : "text-down" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">Portfolio</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Your <span className="neon-text">exposure</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Allocation across asset classes, open risk and closed trade performance.
          </p>
        </div>
        <Link href="/app/trade" className="btn-primary px-4 py-2.5 text-sm">
          <CandlestickChart className="h-4 w-4" /> Open terminal
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="stat-tile neon-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{c.label}</p>
              <c.icon className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <p className={`num mt-2 font-mono text-xl font-bold ${c.tone}`}>{c.value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Allocation */}
        <div className="stat-tile neon-card p-5">
          <h2 className="text-sm font-semibold text-white">Allocation by asset class</h2>
          <p className="mt-1 text-xs text-slate-500">Share of margin currently locked in open positions.</p>

          {allocation.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-sm text-slate-400">No open exposure.</p>
              <p className="mt-1 text-xs text-slate-500">Open a trade to see your allocation build up here.</p>
              <Link href="/app/trade" className="btn-ghost mt-4 px-3 py-1.5 text-xs">
                Go to terminal <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-white/[0.05]">
                {allocation.map(([cat, v]) => (
                  <div
                    key={cat}
                    style={{ width: `${(v.margin / totalAlloc) * 100}%`, background: CAT_COLORS[cat] ?? "#5ba8ff" }}
                    title={`${cat} · ${money(v.margin)}`}
                  />
                ))}
              </div>
              <ul className="mt-5 space-y-3">
                {allocation.map(([cat, v]) => (
                  <li key={cat} className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CAT_COLORS[cat] ?? "#5ba8ff" }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-slate-200">{cat}</span>
                        <span className="num font-mono text-xs text-slate-300">
                          {money(v.margin)} · {(v.margin / totalAlloc * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.05]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(v.margin / totalAlloc) * 100}%`, background: CAT_COLORS[cat] ?? "#5ba8ff" }}
                        />
                      </div>
                      <p className={`mt-1 font-mono text-[10px] ${v.pnl >= 0 ? "text-up" : "text-down"}`}>
                        {v.count} position{v.count === 1 ? "" : "s"} · P&L {v.pnl >= 0 ? "+" : "−"}
                        {money(Math.abs(v.pnl))}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Open positions snapshot */}
        <div className="neon-card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Open positions</h2>
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-400">{open.length}</span>
          </div>
          {open.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-slate-500">Nothing open right now.</p>
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {open.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-xs font-semibold text-white">
                      {p.symbol}
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          p.side === "long" ? "bg-up/10 text-up" : "bg-down/10 text-down"
                        }`}
                      >
                        {p.side} {p.leverage}x
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                      {p.product} · {CATEGORY_META[p.category as Category]?.label ?? p.category} · {shortDate(p.opened_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`num font-mono text-xs font-semibold ${p.unrealized_pnl >= 0 ? "text-up" : "text-down"}`}>
                      {p.unrealized_pnl >= 0 ? "+" : "−"}
                      {money(Math.abs(p.unrealized_pnl))}
                    </p>
                    <p className={`num font-mono text-[10px] ${p.unrealized_pnl >= 0 ? "text-up" : "text-down"}`}>
                      {pct(p.unrealized_pct)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {open.length > 0 && (
            <div className="border-t border-white/[0.06] px-5 py-3">
              <Link href="/app/trade" className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-bright hover:underline">
                Manage positions <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
