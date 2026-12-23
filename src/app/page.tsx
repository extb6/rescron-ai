import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bot,
  BrainCircuit,
  Check,
  ChevronDown,
  Clock,
  Cpu,
  Gauge,
  Globe2,
  LineChart,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MarketTicker } from "@/components/site/MarketTicker";
import { HeroTerminal } from "@/components/site/HeroTerminal";
import { LiveTrades } from "@/components/site/LiveTrades";
import { DEFAULT_BOTS, hasDatabase, sql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import type { Bot as BotType } from "@/lib/types";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

async function loadBots(): Promise<BotType[]> {
  if (!hasDatabase()) return DEFAULT_BOTS.map((b, i) => ({ ...b, id: i + 1, status: true })) as unknown as BotType[];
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

const FEATURES = [
  {
    icon: Cpu,
    title: "Automated Process",
    body: "Our advanced technology streamlines execution, allowing you to navigate markets seamlessly and capture opportunities around the clock.",
    accent: "text-neon-cyan",
    glow: "from-neon-cyan/20",
  },
  {
    icon: BarChart3,
    title: "Optimized Returns",
    body: "Every position is sized and hedged by models trained on years of order-book, funding and momentum data across 120+ pairs.",
    accent: "text-neon-violet",
    glow: "from-neon-violet/20",
  },
  {
    icon: LineChart,
    title: "Bullish Or Bearish",
    body: "Long, short and market-neutral strategies run side by side, so the engine can profit whether the market rises or falls.",
    accent: "text-neon-lime",
    glow: "from-neon-lime/20",
  },
];

const WHY = [
  { icon: BrainCircuit, title: "Adaptive AI", body: "Models retrain continuously on live market regimes and volatility shifts." },
  { icon: ShieldCheck, title: "Risk Guardrails", body: "Hard stop-losses, drawdown limits and position caps on every activation." },
  { icon: Zap, title: "Instant Execution", body: "Sub-second order routing across centralized and on-chain liquidity." },
  { icon: Gauge, title: "5% Avg. Daily PNL", body: "Consistent returns from a diversified basket of high-probability trades." },
  { icon: Lock, title: "Non-Custodial Control", body: "Deposits, withdrawals and internal transfers are tracked transparently." },
  { icon: Globe2, title: "Trade From Anywhere", body: "Fully responsive dashboard, mobile-first and available in every region." },
];

const STEPS = [
  { n: "01", title: "Create Your Account", body: "Register in under 60 seconds with your email. No paperwork, no waiting.", icon: BadgeCheck },
  { n: "02", title: "Deposit Funds", body: "Fund with USDT, BTC, ETH or USDC. Deposits are confirmed by our team.", icon: Wallet },
  { n: "03", title: "Activate a Bot", body: "Pick a portfolio that fits your risk profile and allocate your capital.", icon: Bot },
  { n: "04", title: "Earn & Withdraw", body: "Daily AI profits land in your balance. Withdraw anytime after review.", icon: Rocket },
];

const TESTIMONIALS = [
  {
    quote: "Rescron AI's precision trading is a game-changer, consistently delivering impressive profits. I trust it for my financial success.",
    name: "Marcus D.",
    role: "Swing trader · London",
    pnl: "+312% in 90 days",
  },
  {
    quote: "Effortless trading with Rescron AI. Its adaptability and data-driven approach make it a standout choice. Highly recommended!",
    name: "Aisha K.",
    role: "Portfolio manager · Dubai",
    pnl: "+184% in 60 days",
  },
  {
    quote: "Seamless trades, constant profits — Rescron AI simplifies trading. It's a must-have for anyone in the market.",
    name: "Daniel R.",
    role: "Crypto investor · Singapore",
    pnl: "+96% in 30 days",
  },
];

const FAQS = [
  {
    q: "How does Rescron AI generate profits?",
    a: "Our bots combine momentum, mean-reversion and order-flow signals, trained on years of multi-exchange data. They enter and exit positions automatically and book profits on short timeframes, typically targeting 1.5%–6.5% per day depending on the portfolio.",
  },
  {
    q: "What is the minimum deposit?",
    a: "You can start with as little as $10. Bot portfolios have their own capital ranges — Rescron Nova starts at $100, Pulse at $500 and Apex at $2,500.",
  },
  {
    q: "When can I withdraw my funds?",
    a: "Profits are credited to your balance daily. You can request a withdrawal at any time; requests are reviewed and processed by the operations team, usually within 24 hours.",
  },
  {
    q: "Is my capital returned?",
    a: "Yes. When a bot position reaches the end of its trading duration, the full allocated capital is automatically returned to your balance along with accrued profits.",
  },
  {
    q: "Do you support referrals?",
    a: "Yes. Share your unique referral link and earn a 5% commission on the first deposit of every trader you bring to Rescron AI.",
  },
];

export default async function LandingPage() {
  const [bots, user] = await Promise.all([
    loadBots(),
    getSessionUser().catch(() => null),
  ]);

  return (
    <div className="relative">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="grid-bg radial-fade absolute inset-0 opacity-70" />
        <div className="absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-neon-violet/20 blur-[140px]" />
        <div className="absolute -right-32 top-40 h-[460px] w-[460px] rounded-full bg-neon-cyan/15 blur-[140px]" />

        <div className="container-x relative grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-neon-violet/30 bg-neon-violet/10 px-3.5 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-neon-violet" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-neon-violet">
                Data-Driven Gains
              </span>
            </div>

            <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Effortless Trading, <span className="neon-text">Consistent Gains</span> — AI Brilliance
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              Rescron AI uses advanced AI robots trained on extensive trading data and algorithms to analyze market
              trends and execute profitable trades with high precision. Our AI bots maintain an average{" "}
              <span className="font-semibold text-neon-lime">5% daily PNL</span>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <Link href={user.role === "admin" ? "/admin" : "/app"} className="btn-primary px-6 py-3.5 text-base">
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link href="/register" className="btn-primary px-6 py-3.5 text-base">
                    Start Trading Free <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/login" className="btn-ghost px-6 py-3.5 text-base">
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                ["5.1%", "Avg. daily PNL"],
                ["12.4K", "Active traders"],
                ["$48M+", "Volume traded"],
              ].map(([v, l]) => (
                <div key={l}>
                  <p className="font-mono text-2xl font-bold text-white">{v}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <HeroTerminal />
        </div>
      </section>

      <MarketTicker />

      {/* FEATURES */}
      <section id="features" className="relative py-20 sm:py-28">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Supercharged AI</p>
            <h2 className="section-title mt-3 text-balance">
              Unlocking Markets, <span className="neon-text-violet">Amplifying Returns</span>
            </h2>
            <p className="mt-4 text-slate-400">
              Your ultimate trading companion, utilizing cutting-edge technology to unlock new market potential and
              amplify your investment returns like never before.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="neon-card group overflow-hidden">
                <div className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${f.glow} to-transparent opacity-60 transition group-hover:opacity-100`} />
                <div className="relative">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-black/50">
                    <f.icon className={`h-5 w-5 ${f.accent}`} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative py-20 sm:py-24">
        <div className="absolute inset-0 grid-bg radial-fade opacity-40" />
        <div className="container-x relative">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Pricing</p>
            <h2 className="section-title mt-3 text-balance">
              AI Trading <span className="neon-text-cyan">Portfolios</span>
            </h2>
            <p className="mt-4 text-slate-400">
              Choose a bot that matches your capital and risk appetite. Capital is returned when the trading cycle ends.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {bots.map((bot, i) => {
              const accent =
                bot.color === "cyan"
                  ? { text: "text-neon-cyan", border: "hover:border-neon-cyan/60", chip: "bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30", bar: "from-neon-cyan to-neon-lime" }
                  : bot.color === "amber"
                    ? { text: "text-neon-amber", border: "hover:border-neon-amber/60", chip: "bg-neon-amber/10 text-neon-amber border-neon-amber/30", bar: "from-neon-amber to-neon-pink" }
                    : { text: "text-neon-violet", border: "hover:border-neon-violet/60", chip: "bg-neon-violet/10 text-neon-violet border-neon-violet/30", bar: "from-neon-violet to-neon-cyan" };
              return (
                <div
                  key={bot.id}
                  className={`neon-card flex flex-col ${accent.border} ${i === 1 ? "lg:-translate-y-3 lg:border-neon-violet/40" : ""}`}
                >
                  {i === 1 && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-neon-violet to-neon-cyan px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-neon-violet">
                      Most Popular
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-black/50 ${accent.chip}`}>
                        <Bot className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{bot.name}</h3>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                          {bot.duration} {bot.duration_type} cycle
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 min-h-[40px] text-sm leading-relaxed text-slate-400">{bot.tagline}</p>

                  <div className="mt-5 flex items-end gap-2">
                    <span className={`font-mono text-4xl font-bold ${accent.text}`}>{bot.daily_min}%</span>
                    <span className="pb-1 font-mono text-lg text-slate-500">– {bot.daily_max}%</span>
                    <span className="pb-1.5 text-xs text-slate-500">/ day</span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className={`h-full w-2/3 rounded-full bg-gradient-to-r ${accent.bar}`} />
                  </div>

                  <ul className="mt-6 space-y-3 text-sm">
                    {[
                      ["Portfolio range", `${money(bot.min)} – ${money(bot.max)}`],
                      ["Daily PNL", `${bot.daily_min}% – ${bot.daily_max}%`],
                      ["Trading duration", `${bot.duration} ${bot.duration_type}`],
                      ["Capital returned", "Yes, at cycle end"],
                    ].map(([label, value]) => (
                      <li key={label} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-2 text-slate-400">
                          <Check className="h-4 w-4 text-neon-lime" /> {label}
                        </span>
                        <span className="text-right font-medium text-slate-200">{value}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-white/5 pt-4">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Trading days</p>
                    <div className="flex flex-wrap gap-1.5">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, di) => (
                        <span
                          key={`${d}-${di}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-neon-lime/20 bg-neon-lime/10 font-mono text-[10px] font-semibold text-neon-lime"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={user ? "/app/bots" : "/register"}
                    className="btn-primary mt-7 w-full"
                  >
                    {user ? "Activate Bot" : "Start Now"} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="relative py-20 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Supercharged AI</p>
            <h2 className="section-title mt-3">
              Why Choose <span className="neon-text">Rescron AI</span>?
            </h2>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="group rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-neon-cyan/40 hover:bg-white/[0.04]">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet/25 to-neon-cyan/15 text-neon-cyan">
                    <w.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{w.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{w.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE TRADES */}
      <section className="relative py-16 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-neon-violet/[0.04] to-transparent" />
        <div className="container-x relative">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Market Data</p>
              <h2 className="section-title mt-3">
                Trade From <span className="neon-text-cyan">Anywhere</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-400">
              A live look at trades executed by the Rescron engine across our AI portfolios.
            </p>
          </div>
          <LiveTrades />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative py-20 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Getting Started</p>
            <h2 className="section-title mt-3">
              How It <span className="neon-text-lime">Works</span>
            </h2>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-4xl font-bold text-white/10">{s.n}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-black/50 text-neon-violet">
                    <s.icon className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{s.body}</p>
                {i < STEPS.length - 1 && (
                  <div className="absolute -right-3 top-1/2 hidden h-px w-6 bg-gradient-to-r from-neon-violet/60 to-transparent lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="relative py-16 sm:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Trusted by traders</p>
            <h2 className="section-title mt-3">
              What Our <span className="neon-text-violet">Traders Say</span>
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="neon-card">
                <div className="flex gap-1 text-neon-amber">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-slate-300">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-neon-lime">{t.pnl}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative py-20 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Support</p>
            <h2 className="section-title mt-3">
              Frequently Asked <span className="neon-text-cyan">Questions</span>
            </h2>
            <p className="mt-4 max-w-md text-slate-400">
              Everything you need to know about the platform, payouts and security. Still curious? Reach out to our
              team anytime.
            </p>
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neon-violet/15 text-neon-violet">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">24/7 operations</p>
                <p className="text-xs text-slate-400">Average withdrawal review under 24 hours</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4 open:border-neon-violet/40 open:bg-white/[0.04]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-neon-violet" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-16">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl border border-neon-violet/30 bg-gradient-to-br from-neon-violet/20 via-ink-900 to-neon-cyan/10 p-8 text-center sm:p-14">
            <div className="absolute inset-0 grid-bg opacity-40" />
            <div className="relative">
              <p className="eyebrow">Start in under a minute</p>
              <h2 className="section-title mt-3 text-balance">
                Put Your Capital to Work <span className="neon-text">While You Sleep</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">
                Join 12,400+ traders using Rescron AI bots to capture consistent daily returns across crypto markets.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href={user ? "/app/bots" : "/register"} className="btn-primary px-7 py-3.5 text-base">
                  {user ? "Activate a Bot" : "Create Free Account"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="btn-ghost px-7 py-3.5 text-base">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
