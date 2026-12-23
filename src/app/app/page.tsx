import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Bot,
  CandlestickChart,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Gift,
  Layers,
  LifeBuoy,
  RefreshCw,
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
import { syncProfitsAction } from "@/app/actions/bots";
import { getNotifications } from "@/lib/notify";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

type Stats = { balance: number; total_profit: number; active_capital: number; active_bots: number };
type Act = {
  id: number; capital: number; balance: number; profit: number; expires_at: string; created_at: string;
  status: string; bot_name: string; bot_color: string; daily_min: number; daily_max: number;
};
type Tx = { id: number; type: string; amount: number; description: string; status: string; created_at: string };

/**
 * Internal movements (bot/plan activations, margin allocation, returned capital) move money
 * between your wallet and your own positions — they are not cash flow. Excluding them keeps the
 * "net cash flow" figure and the 14-day balance trend focused on real deposits, earnings and payouts.
 */
const INTERNAL_TX_FILTER = `
  description NOT LIKE 'Bot [%] activation'
  AND description NOT LIKE 'Plan [%] activated'
  AND description <> 'Margin allocated to open positions'
  AND description NOT LIKE 'Capital returned — %'
`;

const QUICK_ACTIONS = [
  { href: "/app/deposits", label: "Deposit", icon: ArrowDownToLine },
  { href: "/app/withdrawals", label: "Withdraw", icon: Wallet },
  { href: "/app/transfers", label: "Transfer", icon: ArrowLeftRight },
  { href: "/app/plans", label: "Plans", icon: Layers },
  { href: "/app/bonuses", label: "Bonuses", icon: Gift },
  { href: "/app/referrals", label: "Referrals", icon: Users },
  { href: "/app/settings", label: "Settings", icon: Settings2 },
  { href: "/app/help", label: "Support", icon: LifeBuoy },
];

export default async function DashboardPage() {
  const user = await requireUser();

  const [statsRes, actsRes, txRes, histRes, flowRes, dailyFlowRes, notifs, bonusSummary, referralInfo] = await Promise.all([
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
    getNotifications("user", user.id, 4),
    getBonusSummary(user.id),
    getUserReferralLevel(user.id),
  ]);

  const stats = statsRes.rows[0] ?? { balance: 0, total_profit: 0, active_capital: 0, active_bots: 0 };
  const acts = actsRes.rows;
  const txs = txRes.rows;
  const netFlow = Number(flowRes.rows[0]?.net ?? 0);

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

  // Rebuild the 7-day balance curve backwards from today's balance using external cash flows.
  const totalChange = dailyChanges.reduce((sum, change) => sum + change, 0);
  let running = stats.balance - totalChange;
  const balanceTrend = dailyChanges.map((change) => {
    running += change;
    return Math.round(running * 100) / 100;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Command center"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Track your wallets, AI portfolios, rewards and market activity from one place."
        actions={
          <>
            <form action={syncProfitsAction}>
              <button type="submit" className="btn-ghost px-4 py-2.5 text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Sync profits
              </button>
            </form>
            <Link href="/app/deposits" className="btn-ghost px-4 py-2.5 text-xs">
              <ArrowDownToLine className="h-3.5 w-3.5" /> Deposit
            </Link>
            <Link href="/app/bots" className="btn-primary px-4 py-2.5 text-xs">
              <Bot className="h-3.5 w-3.5" /> Activate a bot
            </Link>
          </>
        }
      />

      <BalanceCard balance={stats.balance} netFlow={netFlow} trend={balanceTrend} />

      <Panel title="Quick actions" subtitle="Everything you need in one tap." icon={Zap}>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href} href={action.href} className="quick-action group">
              <span className="quick-action-icon">
                <action.icon className="h-[18px] w-[18px] sm:h-[22px] sm:w-[22px]" />
              </span>
              <span className="quick-action-label">{action.label}</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
          <Clock className="h-4 w-4 shrink-0 text-neon-amber" /> Next payout accrues automatically every 24h.
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Total profit earned" value={money(stats.total_profit)} icon={TrendingUp} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Since joining" />
        <StatTile label="Active capital" value={money(stats.active_capital)} icon={CircleDollarSign} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="Working in bots" />
        <StatTile label="Active bots" value={String(stats.active_bots)} icon={Bot} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" sub="Running 24/7" />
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

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Earnings performance" subtitle="Daily compounding returns over the last 14 days." icon={TrendingUp}>
          <ProfitChart data={chartData} />
        </Panel>

        <Panel
          title="Active positions"
          subtitle="Your running AI portfolios."
          icon={Bot}
          action={<Link href="/app/bots" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">Manage <ChevronRight className="h-3.5 w-3.5" /></Link>}
        >
          {acts.length === 0 ? (
            <EmptyState icon={Bot} title="No bots activated yet" description="Launch an AI portfolio to start earning daily returns." action={<Link href="/app/bots" className="btn-primary px-4 py-2 text-xs">Browse AI portfolios</Link>} />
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

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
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

        <Panel
          title="Latest notifications"
          subtitle="Your most recent account updates."
          icon={Bell}
          action={<Link href="/app/notifications" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">View all <ChevronRight className="h-3.5 w-3.5" /></Link>}
        >
          {notifs.length === 0 ? (
            <p className="text-sm text-slate-500">No alerts yet — account activity will show up here.</p>
          ) : (
            <div className="divide-y divide-white/5">
              {notifs.map((n) => (
                <Link key={n.id} href="/app/notifications" className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 transition hover:text-white">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 truncate text-sm text-slate-200">
                      {!n.read_at && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright" />}
                      {n.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{n.body}</p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
