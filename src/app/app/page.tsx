import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpRight,
  Bot,
  CandlestickChart,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Crown,
  Gift,
  Handshake,
  Layers,
  LifeBuoy,
  PieChart,
  RotateCcw,
  Settings2,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { daysRemaining, progressPct } from "@/lib/profit";
import { getBonusSummary, getUserReferralLevel } from "@/lib/bonuses";
import { ProfitChart } from "@/components/app/ProfitChart";
import { BalanceCard } from "@/components/app/BalanceCard";
import { LiveTradeCard } from "@/components/app/LiveTradeCard";
import { EmptyState, Panel, StatTile } from "@/components/ui/DashboardUI";
import { getUserPortfolioTrades } from "@/lib/portfolio";
import { toLiveTrade } from "@/lib/portfolio-view";
import { buildRecoveryProgress, getRecoveryRequests, RECOVERY_STATUS_LABEL } from "@/lib/recovery";
import { getAmbassadorRequest } from "@/lib/ambassador";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

type Stats = { balance: number; total_profit: number; active_capital: number; active_bots: number };
type Act = {
  id: number; capital: number; balance: number; profit: number; expires_at: string; created_at: string;
  status: string; bot_name: string; bot_color: string; daily_min: number; daily_max: number;
};
type Tx = { id: number; type: string; amount: number; description: string; status: string; created_at: string };
type PlanAct = {
  id: number; capital: number; profit: number; expires_at: string; created_at: string; status: string;
  plan_name: string; feature_slug: string;
};

const INTERNAL_TX_FILTER = `
  description NOT LIKE 'Bot [%] activation'
  AND description NOT LIKE 'Plan [%] activated'
  AND description NOT LIKE '% trade opened — %'
  AND description NOT LIKE '% settled — %'
  AND description <> 'Margin allocated to open positions'
  AND description NOT LIKE 'Capital returned — %'
`;

const QUICK_ACTIONS = [
  { href: "/app/deposits", label: "Deposit", icon: ArrowDownToLine },
  { href: "/app/withdrawals", label: "Withdraw", icon: Wallet },
  { href: "/app/transfers", label: "Transfer", icon: ArrowLeftRight },
  { href: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/app/plans", label: "Plans", icon: Layers },
  { href: "/app/bots", label: "Bots", icon: Bot },
  { href: "/app/recovery", label: "Recovery", icon: RotateCcw },
  { href: "/app/ambassador", label: "Ambassador", icon: Handshake },
  { href: "/app/bonuses", label: "Bonuses", icon: Gift },
  { href: "/app/referrals", label: "Referrals", icon: Users },
  { href: "/app/settings", label: "Settings", icon: Settings2 },
  { href: "/app/help", label: "Support", icon: LifeBuoy },
];

const RECOVERY_ACTIVE = ["pending_review", "awaiting_fee", "fee_paid", "processing"];

export default async function DashboardPage() {
  const user = await requireUser();

  const [statsRes, actsRes, txRes, histRes, flowRes, dailyFlowRes, bonusSummary, referralInfo, portfolioTrades, planActs, recoveryReqs, ambReq] = await Promise.all([
    sql<Stats>(
      `SELECT
         (SELECT balance::float8 FROM users WHERE id = $1) AS balance,
         (SELECT COALESCE(SUM(profit),0)::float8 FROM bot_histories WHERE user_id = $1) AS total_profit,
         (SELECT COALESCE(SUM(capital),0)::float8 FROM bot_activations WHERE user_id = $1 AND status = 'active') AS active_capital,
         (SELECT COUNT(*)::int FROM bot_activations WHERE user_id = $1 AND status = 'active') AS active_bots`,
      [user.id],
    ),
    sql<Act>(
      `SELECT a.id, a.capital::float8 AS capital, a.balance::float8 AS balance, a.profit::float8 AS profit,
              a.expires_at, a.created_at, a.status, b.name AS bot_name, b.color AS bot_color,
              b.daily_min::float8 AS daily_min, b.daily_max::float8 AS daily_max
       FROM bot_activations a JOIN bots b ON b.id = a.bot_id
       WHERE a.user_id = $1 ORDER BY a.created_at DESC LIMIT 4`,
      [user.id],
    ),
    sql<Tx>(
      `SELECT id, type, amount::float8 AS amount, description, status, created_at
       FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 6`,
      [user.id],
    ),
    sql<{ day: string; total: string }>(
      `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day, SUM(profit)::text AS total
       FROM bot_histories WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '13 days'
       GROUP BY 1 ORDER BY 1`,
      [user.id],
    ),
    sql<{ net: number }>(
      `SELECT COALESCE(SUM(CASE WHEN type = 'credit' THEN amount ELSE -amount END), 0)::float8 AS net
       FROM transactions
       WHERE user_id = $1 AND created_at >= date_trunc('month', NOW()) AND ${INTERNAL_TX_FILTER}`,
      [user.id],
    ),
    sql<{ day: string; net: number }>(
      `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day,
              SUM(CASE WHEN type = 'credit' THEN amount ELSE -amount END)::float8 AS net
       FROM transactions
       WHERE user_id = $1 AND created_at >= date_trunc('day', NOW()) - INTERVAL '6 days' AND ${INTERNAL_TX_FILTER}
       GROUP BY 1 ORDER BY 1`,
      [user.id],
    ),
    getBonusSummary(user.id),
    getUserReferralLevel(user.id),
    getUserPortfolioTrades(user.id, "active"),
    sql<PlanAct>(
      `SELECT a.id, a.capital::float8 AS capital, a.profit::float8 AS profit, a.expires_at, a.created_at,
              a.status, p.name AS plan_name, p.feature_slug
       FROM plan_activations a JOIN plans p ON p.id = a.plan_id
       WHERE a.user_id = $1 AND a.status = 'active' ORDER BY a.created_at DESC LIMIT 4`,
      [user.id],
    ),
    getRecoveryRequests(user.id),
    getAmbassadorRequest(user.id),
  ]);

  const stats = statsRes.rows[0] ?? { balance: 0, total_profit: 0, active_capital: 0, active_bots: 0 };
  const acts = actsRes.rows;
  const txs = txRes.rows;
  const netFlow = Number(flowRes.rows[0]?.net ?? 0);
  const activeRecovery = recoveryReqs.find((r) => RECOVERY_ACTIVE.includes(r.status));
  const recoveryProgress = activeRecovery ? buildRecoveryProgress(activeRecovery) : null;
  const isAmbassador = user.ambassador_status === "ambassador";
  const ambPending = ambReq && ["pending_fee", "pending_review"].includes(ambReq.status);
  const portfolioProfit = portfolioTrades.reduce((s, t) => s + t.liveProfit, 0);

  const byDay = new Map(histRes.rows.map((r) => [r.day, Number(r.total)]));
  const netByDay = new Map(dailyFlowRes.rows.map((r) => [r.day, Number(r.net)]));
  const chartData: { label: string; value: number }[] = [];
  const dailyChanges: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    chartData.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: byDay.get(key) ?? 0,
    });
    dailyChanges.push(netByDay.get(key) ?? 0);
  }

  const totalChange = dailyChanges.reduce((sum, change) => sum + change, 0);
  let running = stats.balance - totalChange;
  const balanceTrend = dailyChanges.map((change) => {
    running += change;
    return Math.round(running * 100) / 100;
  });

  return (
    <div className="space-y-6">
      <BalanceCard balance={stats.balance} netFlow={netFlow} trend={balanceTrend} />

      <Panel title="Quick actions" subtitle="Everything you need in one tap." icon={Zap}>
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-12">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href} href={action.href} className="quick-action group">
              <span className="quick-action-icon">
                <action.icon className="h-[18px] w-[18px] sm:h-[20px] sm:w-[20px]" />
              </span>
              <span className="quick-action-label">{action.label}</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
          <Clock className="h-4 w-4 shrink-0 text-neon-amber" /> Payouts land automatically — daily, weekly or monthly depending on each plan.
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total profit earned" value={money(stats.total_profit)} icon={TrendingUp} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Since joining" />
        <StatTile label="Active capital" value={money(stats.active_capital)} icon={CircleDollarSign} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="In SpotGride Bots" />
        <StatTile label="Active SpotGride Bots" value={String(stats.active_bots)} icon={Bot} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" sub="Running 24/7" />
      </div>

      {/* New feature progress: Trade Portfolio, Recovery, Ambassador */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Link href="/app/portfolio" className="neon-card group flex flex-col justify-between gap-4 border-brand/25 bg-gradient-to-br from-brand/[0.12] via-ink-900 to-ink-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand-bright">
                <PieChart className="h-5 w-5" />
              </span>
              <span className="badge border-brand/25 bg-brand/10 text-brand-bright">{portfolioTrades.length} open</span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Trade Portfolio</h3>
            <p className="mt-1 text-xs text-slate-400">Forex, Margin &amp; Futures terminals</p>
            {portfolioTrades.length > 0 ? (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Profit accruing</span>
                  <span className="font-mono font-semibold text-neon-lime">+{money(portfolioProfit)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-neon-violet"
                    style={{ width: `${Math.round((portfolioTrades.reduce((s, t) => s + t.progress, 0) / portfolioTrades.length) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-4 text-[11px] text-slate-500">No open trades — activate an account to start.</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-bright">
            Open Trade Portfolio <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link href="/app/recovery" className="neon-card group flex flex-col justify-between gap-4 border-neon-amber/20 bg-gradient-to-br from-neon-amber/[0.08] via-ink-900 to-ink-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-neon-amber/30 bg-neon-amber/10 text-neon-amber">
                <RotateCcw className="h-5 w-5" />
              </span>
              <span className={`badge ${activeRecovery ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-400"}`}>
                {activeRecovery ? RECOVERY_STATUS_LABEL[activeRecovery.status] : "No active case"}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Fund Recovery</h3>
            <p className="mt-1 text-xs text-slate-400">Track a recovery request in real time</p>
            {activeRecovery && recoveryProgress ? (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{recoveryProgress.label}</span>
                  <span className="font-mono font-semibold text-neon-amber">{recoveryProgress.percent}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-neon-amber to-orange-500" style={{ width: `${recoveryProgress.percent}%` }} />
                </div>
              </div>
            ) : (
              <p className="mt-4 text-[11px] text-slate-500">Lost funds somewhere? Submit a recovery request.</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-neon-amber">
            {activeRecovery ? "View progress" : "Start a request"} <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link href="/app/ambassador" className="neon-card group flex flex-col justify-between gap-4 border-amber-300/25 bg-gradient-to-br from-amber-400/[0.1] via-ink-900 to-ink-900">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/35 bg-amber-300/10 text-amber-200">
                <Crown className="h-5 w-5" />
              </span>
              <span className={`badge ${isAmbassador ? "border-amber-300/35 bg-amber-300/10 text-amber-200" : "border-white/10 bg-white/5 text-slate-400"}`}>
                {isAmbassador ? "Ambassador" : ambPending ? (ambReq?.status === "pending_fee" ? "Fee pending" : "Under review") : "Open to apply"}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Ambassador Programme</h3>
            <p className="mt-1 text-xs text-slate-400">Boosted commission, privileges and tasks</p>
            <p className="mt-4 text-[11px] text-slate-500">
              {isAmbassador
                ? "Your ambassador privileges and tasks are live."
                : ambPending
                  ? ambReq?.status === "pending_fee"
                    ? "Complete your submission fee to finish applying."
                    : "Your application is being reviewed by the team."
                  : user.kyc_status === "verified"
                    ? "KYC verified — you're eligible to apply."
                    : "KYC verification required to apply."}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-200">
            {isAmbassador ? "Open ambassador hub" : ambPending ? "View application" : "Explore programme"} <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      <section className="neon-card relative overflow-hidden border-neon-violet/25 bg-gradient-to-r from-neon-violet/[0.13] via-ink-900 to-brand/[0.1] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-neon-violet/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-neon-violet/30 bg-neon-violet/15 text-neon-violet">
              <Gift className="h-5 w-5" />
            </span>
            <div>
              <p className="eyebrow">Rewards &amp; bonuses</p>
              <p className="mt-1 font-mono text-3xl font-bold text-white num">{money(bonusSummary.bonusBalance)}</p>
              <p className="mt-1 text-xs text-slate-400">
                {money(bonusSummary.totalEarned)} total rewards earned · {bonusSummary.availableCount} reward{bonusSummary.availableCount === 1 ? "" : "s"} ready to transfer
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-brand/25 bg-ink-950/60 px-3.5 py-2">
              <p className="text-[9px] uppercase tracking-widest text-slate-500">Referral level</p>
              <p className="font-mono text-xs font-semibold text-brand-bright">
                L{referralInfo.current?.level ?? 0}{referralInfo.current ? ` · ${referralInfo.current.name}` : ""}
              </p>
            </div>
            <Link href="/app/bonuses" className="btn-primary px-4 py-2.5 text-xs">
              Bonus overview <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/app/referrals" className="btn-ghost px-4 py-2.5 text-xs">
              Referrals
            </Link>
          </div>
        </div>
      </section>

      <Link
        href="/app/trade"
        className="neon-card group flex flex-col items-start justify-between gap-4 border-brand/25 bg-gradient-to-r from-brand/12 via-ink-900 to-ink-900 p-5 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand/30 bg-brand/15 text-brand-bright">
            <CandlestickChart className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Trade stocks, ETFs, bonds, commodities, crypto, forex &amp; futures</p>
            <p className="mt-1 text-xs text-slate-400">
              Long or short with isolated margin, live P&amp;L and instant settlement to your wallet.
            </p>
          </div>
        </div>
        <span className="btn-primary shrink-0 px-4 py-2.5 text-xs">
          Open terminal <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      {/* Active plans progress */}
      {planActs.rows.length > 0 && (
        <Panel
          title="Active auto trading plans"
          subtitle="Your running plan cycles and payout progress."
          icon={Layers}
          action={<Link href="/app/plans" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">Manage <ChevronRight className="h-3.5 w-3.5" /></Link>}
        >
          <div className="grid gap-3 md:grid-cols-2">
            {planActs.rows.map((p) => (
              <div key={p.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{p.plan_name}</p>
                    <p className="font-mono text-[11px] text-slate-500">Capital {money(p.capital)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-semibold text-neon-lime">+{money(p.profit)}</p>
                    <p className="font-mono text-[10px] text-slate-500">{daysRemaining(p.expires_at)}d left</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand to-neon-violet" style={{ width: `${progressPct(p.created_at, p.expires_at)}%` }} />
                </div>
                <p className="mt-1.5 text-right text-[10px] text-slate-500">{progressPct(p.created_at, p.expires_at)}% of cycle complete</p>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Open portfolio trades */}
      {portfolioTrades.length > 0 && (
        <Panel
          title="Open portfolio trades"
          subtitle="Live positions across your Forex, Margin and Futures accounts."
          icon={PieChart}
          action={<Link href="/app/portfolio" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">Trade Portfolio <ChevronRight className="h-3.5 w-3.5" /></Link>}
        >
          <div className="grid gap-3 md:grid-cols-2">
            {portfolioTrades.slice(0, 4).map((t) => (
              <LiveTradeCard key={t.id} trade={toLiveTrade(t)} />
            ))}
          </div>
        </Panel>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Earnings performance" subtitle="Daily compounding returns over the last 14 days." icon={TrendingUp}>
          <ProfitChart data={chartData} />
        </Panel>

        <Panel
          title="Active positions"
          subtitle="Your running SpotGride Bots."
          icon={Bot}
          action={<Link href="/app/bots" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">Manage <ChevronRight className="h-3.5 w-3.5" /></Link>}
        >
          {acts.length === 0 ? (
            <EmptyState icon={Bot} title="No bots activated yet" description="Launch a SpotGride Bot to start earning automated returns." action={<Link href="/app/bots" className="btn-primary px-4 py-2 text-xs">Browse SpotGride Bots</Link>} />
          ) : (
            <div className="space-y-3">
              {acts.map((a) => {
                const active = a.status === "active";
                const prog = progressPct(a.created_at, a.expires_at);
                return (
                  <div key={a.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{a.bot_name}</p>
                        <p className="font-mono text-[11px] text-slate-500">Capital {money(a.capital)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm font-semibold text-neon-lime">+{money(a.profit)}</p>
                        <span className={`badge mt-1 ${statusColor(a.status)}`}>{a.status}</span>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${active ? "bg-gradient-to-r from-neon-violet to-neon-cyan" : "bg-neon-lime/60"}`}
                        style={{ width: `${active ? prog : 100}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Auto-compounding returns</span>
                      <span>{active ? `${daysRemaining(a.expires_at)}d left` : "Completed"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Recent transactions"
        subtitle="Latest credits and debits on your account."
        icon={ArrowLeftRight}
        action={<Link href="/app/transactions" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">View all <ChevronRight className="h-3.5 w-3.5" /></Link>}
      >
        {txs.length === 0 ? (
          <EmptyState icon={ArrowLeftRight} title="No transactions yet" description="Make a deposit to get started." />
        ) : (
          <div className="divide-y divide-white/5">
            {txs.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      t.type === "credit"
                        ? "border-neon-lime/25 bg-neon-lime/10 text-neon-lime"
                        : "border-neon-pink/25 bg-neon-pink/10 text-neon-pink"
                    }`}
                  >
                    {t.type === "credit" ? <ArrowDownToLine className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-200">{t.description}</p>
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">{statusLabel(t.status)}</p>
                  </div>
                </div>
                <span className={`shrink-0 font-mono text-sm font-semibold ${t.type === "credit" ? "text-neon-lime" : "text-neon-pink"}`}>
                  {t.type === "credit" ? "+" : "-"}
                  {money(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
