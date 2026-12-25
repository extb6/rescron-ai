import Link from "next/link";
import {
  ArrowRight,
  CandlestickChart,
  CheckCircle2,
  ChevronRight,
  Clock,
  Layers,
  PieChart,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor } from "@/lib/format";
import {
  PORTFOLIO_TYPES,
  getPortfolioSettings,
  getUserPortfolioTrades,
  getUserTradeAccounts,
  type TradeTypeId,
} from "@/lib/portfolio";
import { kycBlockMessage } from "@/lib/kyc";
import { toLiveTrade } from "@/lib/portfolio-view";
import { LiveTradeCard } from "@/components/app/LiveTradeCard";
import { ActivateAccountButton } from "@/components/app/ActivateAccountButton";
import { EmptyState, Panel, StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Trade Portfolio" };
export const dynamic = "force-dynamic";

const TYPE_ICONS: Record<string, typeof CandlestickChart> = {
  forex: CandlestickChart,
  margin: Layers,
  futures: TrendingUp,
};

export default async function TradePortfolioPage() {
  const user = await requireUser();
  const [settings, accounts, active, history, kycMsg, balRes] = await Promise.all([
    getPortfolioSettings(),
    getUserTradeAccounts(user.id),
    getUserPortfolioTrades(user.id, "active"),
    getUserPortfolioTrades(user.id, "history"),
    kycBlockMessage(user, "portfolio"),
    sql<{ balance: string }>("SELECT balance::text FROM users WHERE id = $1", [user.id]),
  ]);
  const balance = Number(balRes.rows[0]?.balance ?? user.balance);
  const accountByType = new Map(accounts.map((a) => [a.trade_type, a.status]));

  const activeStake = active.reduce((s, t) => s + t.amount, 0);
  const accrued = active.reduce((s, t) => s + t.liveProfit, 0);
  const lifetime = history.reduce((s, t) => s + t.payout, 0);
  const completed = history.filter((t) => t.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Trade Portfolio</p>
            <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Forex, Margin &amp; Futures accounts</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Activate the trade accounts you want, open positions with a stake and duration, and watch profit accrue in
              real time. Every trade settles automatically — principal plus profit, less the platform fee, is credited to your balance.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/app/portfolio/history" className="btn-ghost px-4 py-2.5 text-xs">
              <Clock className="h-3.5 w-3.5" /> Trade history
            </Link>
            <Link href="/app/deposits" className="btn-primary px-4 py-2.5 text-xs">
              <Wallet className="h-3.5 w-3.5" /> Add funds
            </Link>
          </div>
        </div>
      </div>

      {kycMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.07] px-4 py-3 text-xs text-neon-amber">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> {kycMsg}</span>
          <Link href="/app/settings?tab=kyc" className="font-semibold underline underline-offset-2">Verify identity</Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Available balance" value={money(balance)} icon={Wallet} accent="text-brand-bright" ring="border-brand/25 bg-brand/10" sub="Ready to trade" />
        <StatTile label="Open trades" value={String(active.length)} icon={PieChart} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub={`${money(activeStake)} staked`} />
        <StatTile label="Profit accruing" value={money(accrued)} icon={TrendingUp} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Across open trades" />
        <StatTile label="Lifetime payouts" value={money(lifetime)} icon={CheckCircle2} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" sub={`${completed} settled trades`} />
      </div>

      {/* Trade accounts */}
      <div className="grid gap-5 lg:grid-cols-3">
        {PORTFOLIO_TYPES.map((t) => {
          const cfg = settings.types[t.id as TradeTypeId];
          const status = accountByType.get(t.id);
          const activeAccount = status === "active";
          const Icon = TYPE_ICONS[t.id] ?? CandlestickChart;
          return (
            <section
              key={t.id}
              className={`neon-card relative flex flex-col overflow-hidden ${activeAccount ? "border-white/15" : "border-white/10"}`}
            >
              <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-3xl" style={{ background: t.accent }} />
              <div className="relative flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10" style={{ background: `${t.accent}1f`, color: t.accent }}>
                  <Icon className="h-5 w-5" />
                </span>
                {!cfg.enabled ? (
                  <span className="badge border-white/10 bg-white/5 text-slate-400">Unavailable</span>
                ) : activeAccount ? (
                  <span className="badge border-neon-lime/30 bg-neon-lime/10 text-neon-lime">Account active</span>
                ) : (
                  <span className="badge border-white/10 bg-white/5 text-slate-400">Not activated</span>
                )}
              </div>
              <h2 className="relative mt-4 text-base font-bold text-white">{t.name}</h2>
              <p className="relative mt-1 text-xs font-medium" style={{ color: t.accent }}>{t.tagline}</p>
              <p className="relative mt-2 flex-1 text-xs leading-relaxed text-slate-400">{t.short}</p>
              <div className="relative mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg border border-white/10 bg-black/25 px-2 py-2">
                  <p className="font-mono text-sm font-semibold text-white">{money(cfg.minAccount)}</p>
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">Min balance</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-2 py-2">
                  <p className="font-mono text-sm font-semibold text-white">{cfg.maxLeverage}×</p>
                  <p className="text-[9px] uppercase tracking-wider text-slate-500">Max leverage</p>
                </div>
              </div>
              {activeAccount ? (
                <Link
                  href={`/app/portfolio/${t.id}`}
                  className="relative mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand to-neon-violet px-4 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Open {t.name.split(" ")[0]} terminal <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : cfg.enabled ? (
                <div className="relative">
                  <ActivateAccountButton tradeType={t.id} label={`Activate ${t.name}`} />
                  <p className="mt-2 text-center text-[10px] text-slate-500">Requires an available balance of at least {money(cfg.minAccount)}.</p>
                </div>
              ) : (
                <p className="relative mt-4 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-center text-[11px] text-slate-500">
                  This account type is temporarily unavailable.
                </p>
              )}
            </section>
          );
        })}
      </div>

      {/* Active trades */}
      <Panel
        title="Open trades"
        subtitle="Profit accrues over the trade duration and settles automatically."
        icon={TrendingUp}
        action={
          <Link href="/app/portfolio/history" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">
            History <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {active.length === 0 ? (
          <EmptyState
            icon={PieChart}
            title="No open trades"
            description="Activate a trade account and open your first position from a terminal."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {active.map((t) => (
              <LiveTradeCard key={t.id} trade={toLiveTrade(t)} />
            ))}
          </div>
        )}
      </Panel>

      {/* Recent history */}
      <Panel
        title="Recently settled"
        subtitle="Your latest closed trades and payouts."
        icon={Clock}
        action={
          <Link href="/app/portfolio/history" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">Settled trades will appear here.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {history.slice(0, 6).map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-200">
                    {t.symbol} <span className="text-[10px] uppercase text-slate-500">{t.side} · {t.trade_type}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t.closed_at ? new Date(t.closed_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-right">
                  <div>
                    <p className="font-mono text-sm font-semibold text-neon-lime">+{money(t.profit)}</p>
                    <p className="font-mono text-[10px] text-slate-500">paid {money(t.payout)}</p>
                  </div>
                  <span className={`badge ${statusColor(t.status)}`}>{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
