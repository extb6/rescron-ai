import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bot,
  Check,
  CircleDollarSign,
  Clock,
  Gauge,
  Layers,
  Lock,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MarketTicker, type TickerQuote } from "@/components/site/MarketTicker";
import { HeroTerminal } from "@/components/site/HeroTerminal";
import { Reveal } from "@/components/site/Reveal";
import { Sparkline } from "@/components/Sparkline";
import { FeatureDemo } from "@/components/features/FeatureDemo";
import { DEFAULT_BOTS, hasDatabase, sql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { FEATURES } from "@/lib/features";
import { getQuotes, quotePrice } from "@/lib/market";
import { CATEGORIES } from "@/lib/instruments";
import { money } from "@/lib/format";
import type { Bot as BotType } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadBots(): Promise<BotType[]> {
  if (!hasDatabase()) {
    return DEFAULT_BOTS.map((b, i) => ({ ...b, id: i + 1, status: true })) as unknown as BotType[];
  }
  try {
    const res = await sql<BotType>(
      `SELECT id, name, slug, tagline, daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              min::float8 AS min, max::float8 AS max, duration, duration_type, status, color, logo
       FROM bots WHERE status = TRUE ORDER BY id ASC`,
    );
    return res.rows;
  } catch {
    return DEFAULT_BOTS.map((b, i) => ({ ...b, id: i + 1, status: true })) as unknown as BotType[];
  }
}

const STEPS = [
  { n: "01", title: "Open your account", body: "Register with an email in under a minute. Your dashboard, market access and wallet are created instantly.", icon: BadgeCheck },
  { n: "02", title: "Fund your balance", body: "Create a deposit request, send the asset, and the operations team confirms it to your balance.", icon: Wallet },
  { n: "03", title: "Trade or delegate", body: "Open positions across seven asset classes yourself, or activate an AI portfolio and let it trade for you.", icon: BarChart3 },
  { n: "04", title: "Track, close, withdraw", body: "Monitor live P&L, close positions whenever you want and request withdrawals to your wallet.", icon: Rocket },
];

const PRINCIPLES = [
  { title: "One balance, every market", body: "Margin, AI portfolios and realised P&L all settle to the same wallet. No transfers between silos.", icon: Layers },
  { title: "Risk shown up front", body: "Every leveraged ticket previews margin, fee and liquidation price before you confirm.", icon: ShieldCheck },
  { title: "Instant settlement", body: "Closing a position returns margin and profit immediately — no waiting period.", icon: Zap },
  { title: "Isolated positions", body: "Each position locks its own margin, so one trade can never draw on the rest of your account.", icon: Lock },
  { title: "24/7 crypto access", body: "Digital-asset markets never close, and your portfolio marks to market around the clock.", icon: Clock },
  { title: "Human-reviewed payouts", body: "Deposits and withdrawals pass through an admin queue you can follow from request to completion.", icon: Gauge },
];

const FAQS = [
  {
    q: "What can I trade on VornexChain?",
    a: "Stocks, ETFs, bonds, commodities, crypto, forex and futures. You can also let one of three AI portfolios manage a basket for you on a fixed cycle.",
  },
  {
    q: "How does the AI portfolio engine work?",
    a: "Each portfolio has a defined daily target range and cycle length. Capital is allocated when you activate it, profits accrue daily and the full capital returns at the end of the cycle.",
  },
  {
    q: "What leverage is available?",
    a: "Up to 5× on stocks and ETFs, 3× on bond funds, 10× on crypto, 20× on commodities and futures, and 30× on major forex pairs. Margin is isolated per position.",
  },
  {
    q: "How fast are deposits and withdrawals?",
    a: "Crypto deposits are credited after the operations team confirms the transaction, usually within a few hours. Withdrawals are reviewed in the admin queue and paid to the address you provide.",
  },
  {
    q: "Is there a minimum?",
    a: "Deposits start at $10, trading positions from $10 of margin, and AI portfolios from $100 depending on the strategy.",
  },
  {
    q: "Is my capital protected?",
    a: "Trading and leverage carry risk, and losses can reduce your balance. The platform shows margin, fees and liquidation levels before every trade, but it cannot guarantee returns.",
  },
];

export default async function LandingPage() {
  const [bots, user] = await Promise.all([loadBots(), getSessionUser().catch(() => null)]);
  const now = Date.now();
  const quotes = getQuotes(now);
  const ticker: TickerQuote[] = quotes.map((q) => ({
    symbol: q.symbol,
    price: q.price,
    changePct: q.changePct,
    decimals: q.decimals,
    category: q.category,
  }));
  const featuredSymbols = ["BTC/USD", "NVDA", "SPY", "XAU/USD", "EUR/USD", "ES=F"];
  const featured = featuredSymbols
    .map((s) => quotes.find((q) => q.symbol === s))
    .filter((q): q is (typeof quotes)[number] => Boolean(q));
  const movers = [...quotes].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 5);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink-950">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-grid" aria-hidden="true" />

          <div className="container-x relative">
            <div className="grid items-center gap-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
              <div className="max-w-[620px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] py-1.5 pl-2 pr-3.5 text-[11px] font-medium text-slate-300 backdrop-blur">
                  <span className="flex items-center gap-1.5 rounded-full bg-up-soft px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-up">
                    <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-up" />
                    Live
                  </span>
                  AI portfolios + multi-asset terminal
                </div>

                <h1 className="mt-6 text-[48px] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-[64px] lg:text-[72px]">
                  Every market.
                  <br />
                  <span className="text-gradient">One AI edge.</span>
                </h1>

                <p className="mt-6 max-w-[540px] text-[15px] leading-relaxed text-slate-400 sm:text-[17px]">
                  Trade stocks, ETFs, bonds, commodities, crypto, forex, futures and margin from a single balance —
                  or let autonomous AI portfolios run a diversified strategy for you.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link href="/register" className="btn-primary h-12 px-6 text-[15px]">
                    Open free account <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/markets" className="btn-secondary h-12 px-6 text-[15px]">
                    Explore markets <ArrowDown className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-slate-500">
                  {["10 market features", "7 asset classes", "Instant settlement"].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-up-soft text-up">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                      {item}
                    </span>
                  ))}
                </div>

                <div className="mt-9 hidden max-w-[520px] items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-bright">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">Human in the loop.</span> Every deposit and withdrawal is
                    reviewed in the admin console, while trades settle instantly against a transparent simulated feed.
                  </p>
                </div>
              </div>

              <HeroTerminal />
            </div>
          </div>
        </section>

        <MarketTicker initial={ticker} />

        {/* Stats strip */}
        <section className="border-b border-white/[0.06] bg-ink-900/30">
          <div className="container-x grid grid-cols-2 gap-px py-8 sm:grid-cols-4 sm:py-10">
            {[
              { value: "30+", label: "Tradable instruments", sub: "Stocks to futures" },
              { value: "7", label: "Asset classes", sub: "One clean terminal" },
              { value: "10", label: "Market features", sub: "Each with a full workflow" },
              { value: "3", label: "AI portfolios", sub: "Managed by the engine" },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-3 text-center sm:px-6">
                <p className="num text-3xl font-semibold tracking-tight text-white sm:text-4xl">{stat.value}</p>
                <p className="mt-2 text-xs font-semibold text-slate-300 sm:text-[13px]">{stat.label}</p>
                <p className="mt-1 text-[11px] text-slate-600">{stat.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features grid */}
        <section id="features" className="relative scroll-mt-24 py-20 sm:py-28">
          <div className="container-x">
            <div className="mx-auto max-w-[720px] text-center">
              <p className="eyebrow">Ten market features</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[44px] sm:leading-[1.08]">
                Ten ways to put capital to work.
              </h2>
              <p className="mx-auto mt-4 max-w-[580px] text-[15px] leading-relaxed text-slate-400">
                Every feature has its own page, its own workflow and its own interactive simulator — so you can see
                exactly how it works before you commit a dollar.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {FEATURES.map((feature, i) => (
                <Reveal key={feature.slug} delay={i * 45}>
                  <Link
                    href={`/features/${feature.slug}`}
                    className="card card-hover group flex h-full flex-col p-5"
                    style={{ borderColor: `${feature.accent}22` }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl border"
                        style={{ borderColor: `${feature.accent}30`, background: `${feature.accent}14`, color: feature.accent }}
                      >
                        <feature.icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.01em] text-white">{feature.name}</h3>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">{feature.short}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 transition-all group-hover:gap-2.5 group-hover:text-brand-bright">
                      How it works <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Live market board preview */}
        <section id="markets" className="relative scroll-mt-24 border-y border-white/[0.06] bg-ink-900/30 py-20 sm:py-24">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-[560px]">
                <p className="eyebrow">Live market board</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px] sm:leading-[1.1]">
                  One feed. Every asset class.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
                  Prices are generated by a single deterministic market engine, so charts, fills and P&amp;L always agree.
                </p>
              </div>
              <Link href="/markets" className="btn-secondary h-11 shrink-0 px-5">
                Open market board <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  href={`/markets?category=${cat}`}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-brand/40 hover:text-white"
                >
                  {cat}
                </Link>
              ))}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
              <div className="card overflow-hidden">
                <div className="hidden grid-cols-[1.5fr_1fr_0.9fr_0.8fr_1fr] gap-4 border-b border-white/[0.06] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 sm:grid">
                  <span>Instrument</span>
                  <span className="text-right">Price</span>
                  <span className="text-right">24h</span>
                  <span className="text-right">Trend</span>
                  <span className="text-right">Market</span>
                </div>
                {featured.map((q, idx) => (
                  <Link
                    key={q.symbol}
                    href={`/markets/${q.slug}`}
                    className={`grid grid-cols-2 items-center gap-4 px-5 py-4 transition hover:bg-white/[0.03] sm:grid-cols-[1.5fr_1fr_0.9fr_0.8fr_1fr] ${
                      idx !== featured.length - 1 ? "border-b border-white/[0.05]" : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold"
                        style={{ backgroundColor: `${q.color}1F`, color: q.color }}
                      >
                        {q.badge}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{q.symbol}</p>
                        <p className="truncate text-[11px] text-slate-500">{q.name}</p>
                      </div>
                    </div>
                    <p className="num text-right font-mono text-sm text-slate-100">{quotePrice(q.price, q)}</p>
                    <p className={`num text-right font-mono text-xs font-semibold ${q.changePct >= 0 ? "text-up" : "text-down"}`}>
                      {q.changePct >= 0 ? "+" : ""}
                      {q.changePct.toFixed(2)}%
                    </p>
                    <div className="hidden justify-end sm:flex">
                      <Sparkline data={q.sparkline} positive={q.changePct >= 0} width={74} height={26} />
                    </div>
                    <p className="hidden text-right text-[11px] text-slate-500 sm:block">{q.category}</p>
                  </Link>
                ))}
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Today&apos;s biggest moves</p>
                  <span className="badge border-white/10 bg-white/[0.03] text-[10px] text-slate-500">24h</span>
                </div>
                <div className="mt-4 space-y-3">
                  {movers.map((q) => (
                    <Link key={q.symbol} href={`/markets/${q.slug}`} className="group flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: q.color }} />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-slate-200 group-hover:text-white">{q.symbol}</p>
                          <p className="truncate text-[10px] text-slate-500">{q.category}</p>
                        </div>
                      </div>
                      <span className={`num font-mono text-xs font-semibold ${q.changePct >= 0 ? "text-up" : "text-down"}`}>
                        {q.changePct >= 0 ? "+" : ""}
                        {q.changePct.toFixed(2)}%
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[11px] leading-relaxed text-slate-500">
                  <span className="font-semibold text-slate-300">Simulated feed.</span> Quotes refresh continuously and are
                  identical for every user, which keeps charts and fills consistent.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI portfolios */}
        <section id="portfolios" className="relative scroll-mt-24 py-20 sm:py-28">
          <div className="container-x">
            <div className="mx-auto max-w-[680px] text-center">
              <p className="eyebrow">AI portfolios</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[44px] sm:leading-[1.08]">
                Let the engine trade while you sleep.
              </h2>
              <p className="mx-auto mt-4 max-w-[560px] text-[15px] leading-relaxed text-slate-400">
                Prefer a hands-off approach? Allocate capital to one of three AI portfolios. Profits accrue daily and your
                capital is returned when the cycle ends.
              </p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {bots.map((bot, i) => {
                const accent =
                  bot.color === "cyan"
                    ? { text: "text-neon-cyan", border: "border-neon-cyan/25", bar: "from-neon-cyan to-brand", glow: "bg-neon-cyan/10" }
                    : bot.color === "amber"
                      ? { text: "text-neon-amber", border: "border-neon-amber/25", bar: "from-neon-amber to-neon-pink", glow: "bg-neon-amber/10" }
                      : { text: "text-neon-violet", border: "border-neon-violet/25", bar: "from-neon-violet to-brand-cyan", glow: "bg-neon-violet/10" };
                return (
                  <Reveal key={bot.id} delay={i * 80}>
                    <div className={`card relative overflow-hidden p-6 ${accent.border}`}>
                      <div className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full blur-3xl ${accent.glow}`} />
                      <div className="relative">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className={`flex h-10 w-10 items-center justify-center rounded-xl border bg-white/[0.04] ${accent.border} ${accent.text}`}>
                              <Bot className="h-[18px] w-[18px]" />
                            </span>
                            <div>
                              <h3 className="text-[15px] font-semibold text-white">{bot.name}</h3>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                                {bot.duration} {bot.duration_type} cycle
                              </p>
                            </div>
                          </div>
                          <span className={`num font-mono text-sm font-bold ${accent.text}`}>
                            {bot.daily_min}–{bot.daily_max}%
                          </span>
                        </div>
                        <p className="mt-4 min-h-[44px] text-sm leading-relaxed text-slate-400">{bot.tagline}</p>
                        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className={`h-full w-2/3 rounded-full bg-gradient-to-r ${accent.bar}`} />
                        </div>
                        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">Capital range</p>
                            <p className="num mt-1 font-mono font-semibold text-slate-200">
                              {money(bot.min, { compact: true })} – {money(bot.max, { compact: true })}
                            </p>
                          </div>
                          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">Daily target</p>
                            <p className="num mt-1 font-mono font-semibold text-slate-200">
                              {bot.daily_min}% – {bot.daily_max}%
                            </p>
                          </div>
                        </div>
                        <Link href={user ? "/app/bots" : "/register"} className="btn-secondary mt-5 w-full">
                          {user ? "Activate portfolio" : "Get started"} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
            <p className="mt-5 text-center text-[11px] text-slate-600">
              Target ranges are illustrative and not guaranteed. Capital is at risk.
            </p>
          </div>
        </section>

        {/* Interactive risk section */}
        <section className="relative overflow-hidden border-y border-white/[0.06] bg-ink-900/40 py-20 sm:py-24">
          <div className="beam -left-32 top-10 bg-brand/40" aria-hidden="true" />
          <div className="container-x relative">
            <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="lg:sticky lg:top-28">
                <p className="eyebrow">Try the risk engine</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px] sm:leading-[1.1]">
                  See the liquidation price before you trade.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
                  Drag the margin, leverage and market-move controls. The simulator shows how notional exposure, margin
                  and liquidation distance move together — the same maths the trade ticket uses.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {[
                    "Isolated margin per position",
                    "Fees previewed before confirmation",
                    "Automatic close at 100% margin loss",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand/15 text-brand-bright">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/features/margin-trading" className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-bright transition hover:gap-2.5">
                  Explore margin trading <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <FeatureDemo kind="leverage" config={{ symbol: "ES=F", maxLeverage: 20, product: "futures" }} accent="#f472b6" />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-24 py-20 sm:py-28">
          <div className="container-x">
            <div className="mx-auto max-w-[640px] text-center">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[44px] sm:leading-[1.08]">
                From sign-up to first trade in minutes.
              </h2>
            </div>
            <div className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="pointer-events-none absolute left-[12%] right-[12%] top-6 hidden h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent lg:block" />
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={i * 90} className="relative">
                  <div className="relative flex flex-col items-start">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand/25 bg-ink-900 text-brand-bright shadow-[0_0_30px_-10px_rgba(59,140,255,0.7)]">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="mt-5 font-mono text-[11px] font-semibold tracking-[0.2em] text-slate-600">{step.n}</span>
                    <h3 className="mt-2 text-base font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="border-y border-white/[0.06] bg-ink-900/30 py-20 sm:py-24">
          <div className="container-x">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="eyebrow">Why VornexChain</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px] sm:leading-[1.1]">
                  Built like an exchange. Explained like an app.
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400">
                  The terminal gives you real mechanics — margin, liquidation, settlement — without hiding them behind
                  jargon. Everything you need to understand a trade is on the ticket.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/features" className="btn-primary">
                    Compare all features <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/register" className="btn-secondary">
                    Create account
                  </Link>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {PRINCIPLES.map((p, i) => (
                  <Reveal key={p.title} delay={i * 50}>
                    <div className="card card-hover h-full p-5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-bright">
                        <p.icon className="h-4 w-4" />
                      </span>
                      <h3 className="mt-4 text-sm font-semibold text-white">{p.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{p.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 py-20 sm:py-28">
          <div className="container-x">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="eyebrow">FAQ</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px] sm:leading-[1.1]">
                  Questions, answered plainly.
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                  Still unsure about something? Every feature page explains the mechanics, costs and risks in more detail.
                </p>
              </div>
              <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {FAQS.map((item) => (
                  <details key={item.q} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-slate-100 [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <Plus className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="mt-3 max-w-2xl pr-6 text-sm leading-relaxed text-slate-400">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06] py-20 sm:py-24">
          <div className="hero-glow" aria-hidden="true" />
          <div className="container-x relative">
            <div className="relative overflow-hidden rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/15 via-ink-900 to-ink-900 px-6 py-12 text-center sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-cyan/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-neon-violet/10 blur-3xl" />
              <div className="relative mx-auto max-w-2xl">
                <span className="badge mx-auto border-white/15 bg-white/[0.05] text-slate-300">
                  <CircleDollarSign className="h-3 w-3 text-brand-bright" /> Start in under a minute
                </span>
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[44px] sm:leading-[1.08]">
                  Your first trade is one account away.
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-slate-400">
                  Open a VornexChain account, fund your balance and choose your first market — or activate an AI portfolio
                  and let the engine do the work.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link href="/register" className="btn-primary h-12 px-7 text-[15px]">
                    Open free account <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <Link href="/features" className="btn-secondary h-12 px-7 text-[15px]">
                    See how features work
                  </Link>
                </div>
                <p className="mt-5 text-[11px] text-slate-500">Trading involves risk. Simulated market data is used throughout this environment.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
