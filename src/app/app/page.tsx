import Link from "next/link";
import {
  ArrowDownToLine,
  CandlestickChart,
  ArrowUpRight,
  Bot,
  ChevronRight,
  CircleDollarSign,
  Gift,
  Clock,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, statusColor, statusLabel } from "@/lib/format";
import { daysRemaining, progressPct } from "@/lib/profit";
import { getBonusSummary, getUserReferralLevel } from "@/lib/bonuses";
import { ProfitChart } from "@/components/app/ProfitChart";
import { syncProfitsAction } from "@/app/actions/bots";
import { getNotifications } from "@/lib/notify";
import { Bell, Settings2, LifeBuoy, ArrowLeftRight } from "lucide-react";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

type Stats = { balance: number; total_profit: number; active_capital: number; active_bots: number };
type Act = {
  id: number; capital: number; balance: number; profit: number; expires_at: string; created_at: string;
  status: string; bot_name: string; bot_color: string; daily_min: number; daily_max: number;
};
type Tx = { id: number; type: string; amount: number; description: string; status: string; created_at: string };

export default async function DashboardPage() {
  const user = await requireUser();

  const [statsRes, actsRes, txRes, histRes, notifs, bonusSummary, referralInfo] = await Promise.all([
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
    getNotifications("user", user.id, 4),
    getBonusSummary(user.id),
    getUserReferralLevel(user.id),
  ]);

  const stats = statsRes.rows[0] ?? { balance: 0, total_profit: 0, active_capital: 0, active_bots: 0 };
  const acts = actsRes.rows;
  const txs = txRes.rows;

  const byDay = new Map(histRes.rows.map((r) => [r.day, Number(r.total)]));
  const chartData: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    chartData.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: byDay.get(key) ?? 0,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Welcome back, <span className="neon-text">{user.name.split(" ")[0]}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">Here&apos;s how your AI portfolios are performing.</p>
        </div>
        <div className="flex items-center gap-2">
          <form action={syncProfitsAction}>
            <button type="submit" className="btn-ghost px-4 py-2.5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Sync profits
            </button>
          </form>
          <Link href="/app/bots" className="btn-primary px-4 py-2.5 text-xs">
            <Bot className="h-3.5 w-3.5" /> Activate a bot
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Available balance", value: money(stats.balance), icon: Wallet, accent: "text-neon-violet", sub: "Withdrawable anytime" },
          { label: "Total profit earned", value: money(stats.total_profit), icon: TrendingUp, accent: "text-neon-lime", sub: "Since joining" },
          { label: "Active capital", value: money(stats.active_capital), icon: CircleDollarSign, accent: "text-neon-cyan", sub: "Working in bots" },
          { label: "Active bots", value: String(stats.active_bots), icon: Bot, accent: "text-neon-amber", sub: "Running 24/7" },
        ].map((s) => (
          <div key={s.label} className="neon-card">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{s.label}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-black/40 ${s.accent}`}>
                <s.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-white">{s.value}</p>
            <p className="mt-1 text-xs text-slate-500">{s.sub}</p>
          </div>
        ))}
      </div>

      <section className="neon-card relative overflow-hidden border-neon-violet/25 bg-gradient-to-r from-neon-violet/[0.12] via-ink-900 to-brand/[0.08] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-neon-violet/20 blur-3xl" />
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
        className="neon-card group flex flex-col items-start justify-between gap-4 border-brand/20 bg-gradient-to-r from-brand/10 via-ink-900 to-ink-900 p-5 sm:flex-row sm:items-center"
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
        <div className="neon-card">
          <ProfitChart data={chartData} />
        </div>

        <div className="neon-card min-w-0 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Active positions</h2>
            <Link href="/app/bots" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">
              Manage <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {acts.length === 0 ? (
            <div className="mt-8 flex flex-1 flex-col items-center justify-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-400">
                <Bot className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm text-slate-400">No bots activated yet.</p>
              <Link href="/app/bots" className="btn-primary mt-4 px-4 py-2 text-xs">
                Browse AI portfolios
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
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
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="neon-card">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Recent transactions</h2>
            <Link href="/app/transactions" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {txs.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No transactions yet. Make a deposit to get started.</p>
          ) : (
            <div className="mt-3 divide-y divide-white/5">
              {txs.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 py-3">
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
        </div>

        <div className="neon-card">
          <h2 className="text-sm font-semibold text-white">Quick actions</h2>
          <div className="mt-4 grid gap-2.5">
            {[
              { href: "/app/deposits", label: "Deposit funds", sub: "USDT, BTC, ETH, USDC", icon: ArrowDownToLine, color: "text-neon-cyan" },
              { href: "/app/withdrawals", label: "Request withdrawal", sub: "Fast review & email confirmation", icon: Wallet, color: "text-neon-violet" },
              { href: "/app/transfers", label: "Internal transfer", sub: "Send to another member", icon: ArrowLeftRight, color: "text-neon-cyan" },
              { href: "/app/settings", label: "Account settings", sub: "Security, alerts & preferences", icon: Settings2, color: "text-neon-amber" },
              { href: "/app/help", label: "Help & support", sub: "FAQs and support tickets", icon: LifeBuoy, color: "text-neon-lime" },
              { href: "/app/plans", label: "Feature plans", sub: "Activate plans across all features", icon: CircleDollarSign, color: "text-neon-cyan" },
              { href: "/app/bonuses", label: "Bonuses & rewards", sub: "Claim rewards to available balance", icon: Gift, color: "text-neon-violet" },
              { href: "/app/referrals", label: "Invite & earn", sub: "Share your referral link", icon: CircleDollarSign, color: "text-neon-lime" },
            ].map((a) => (
              <Link key={a.href} href={a.href} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-3 transition hover:border-neon-violet/40 hover:bg-white/[0.04]">
                <span className="flex items-center gap-3">
                  <a.icon className={`h-4 w-4 ${a.color}`} />
                  <span>
                    <span className="block text-sm font-medium text-white">{a.label}</span>
                    <span className="block text-[11px] text-slate-500">{a.sub}</span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </Link>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
            <Clock className="h-4 w-4 text-neon-amber" /> Next payout accrues automatically every 24h.
          </div>
        </div>
      </div>

      <div className="neon-card">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Bell className="h-4 w-4 text-brand-bright" /> Latest notifications
          </h2>
          <Link href="/app/notifications" className="flex items-center gap-1 text-xs text-neon-cyan hover:text-neon-cyan/80">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {notifs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No alerts yet — account activity will show up here.</p>
        ) : (
          <div className="mt-3 divide-y divide-white/5">
            {notifs.map((n) => (
              <Link key={n.id} href="/app/notifications" className="flex items-center justify-between gap-3 py-3 transition hover:text-white">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-sm text-slate-200">
                    {!n.read_at && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright" />}
                    {n.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">{n.body}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
