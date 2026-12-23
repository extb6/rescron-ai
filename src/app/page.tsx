import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  Check,
  CheckCircle2,
  Coins,
  FileText,
  Globe2,
  Layers,
  Lock,
  MessageCircle,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { HeroSlides } from "@/components/site/HeroSlides";
import { ReturnCalculator } from "@/components/site/ReturnCalculator";
import { Testimonials } from "@/components/site/Testimonials";
import { TradingTerminal } from "@/components/site/TradingTerminal";
import { CookieBanner } from "@/components/site/CookieBanner";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "VornexChain - All-in-One Financial Ecosystem" },
  description:
    "Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.",
};

const XCHAIN_FEATURES: { icon: LucideIcon; title: string; body: string; color: string }[] = [
  {
    icon: Brain,
    title: "Neural Processing",
    body: "Advanced machine learning algorithms process millions of data points per second to predict market movements with unprecedented accuracy.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Zap,
    title: "Lightning Execution",
    body: "Execute trades in microseconds. Xchain ensures you never miss an opportunity with instant order execution across all markets.",
    color: "text-vx-accent bg-vx-accent/15",
  },
  {
    icon: RefreshCw,
    title: "Adaptive Strategies",
    body: "Xchain learns from every trade, continuously optimizing strategies to adapt to changing market conditions in real-time.",
    color: "text-sky-400 bg-sky-400/15",
  },
  {
    icon: BarChart3,
    title: "Market Analysis",
    body: "24/7 monitoring of global markets including stocks, forex, crypto, and futures with comprehensive technical and fundamental analysis.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: ShieldCheck,
    title: "Risk Management",
    body: "Intelligent risk assessment protects your capital with automated stop-losses, position sizing, and portfolio diversification.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: Coins,
    title: "Passive Income",
    body: "Let Xchain work for you. Generate consistent passive income returns while you sleep through automated intelligent trading.",
    color: "text-amber-400 bg-amber-400/15",
  },
];

const XCHAIN_STATS = [
  ["99.7%", "Uptime Reliability"],
  ["0.003s", "Avg. Execution Time"],
  ["$2.5B+", "AI-Managed Assets"],
  ["500K+", "Active Users"],
];

const FUTURES_POINTS: { icon: LucideIcon; title: string; body: string; color: string }[] = [
  {
    icon: TrendingUp,
    title: "Long Positions",
    body: "Xchain identifies undervalued assets and opens long positions to profit from upward price movements.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: TrendingDown,
    title: "Short Positions",
    body: "During bearish conditions, Xchain hedges your portfolio by opening short positions to capture downward moves.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: RefreshCw,
    title: "Automated Rebalancing",
    body: "The AI continuously rebalances positions to maintain optimal risk-reward ratios and maximize returns.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Coins,
    title: "Daily Returns",
    body: "Earn consistent daily returns deposited directly to your account, ranging from 2% to 10% based on your plan.",
    color: "text-vx-accent bg-vx-accent/15",
  },
];

const BAR_HEIGHTS = [38, 62, 48, 74, 56, 86, 64, 92, 70, 80, 58, 88, 72, 96];

const PLANS = [
  {
    name: "Basic Plan",
    range: "$250 - $4,999",
    daily: "2%",
    duration: "7 days",
    roi: "14%",
    accent: "from-sky-500/25 via-sky-500/5",
    border: "border-sky-400/25",
    icon: Layers,
  },
  {
    name: "Classic Plan",
    range: "$5,000 - $19,999",
    daily: "4%",
    duration: "10 days",
    roi: "40%",
    accent: "from-vx-primary/35 via-vx-primary/10",
    border: "border-vx-primary/60",
    icon: Star,
    popular: true,
  },
  {
    name: "Bronze Plan",
    range: "$20,000 - $49,999",
    daily: "6%",
    duration: "15 days",
    roi: "90%",
    accent: "from-amber-600/30 via-amber-600/5",
    border: "border-amber-500/30",
    icon: Award,
  },
  {
    name: "Premium Plan",
    range: "$50,000 - Unlimited",
    daily: "10%",
    duration: "20 days",
    roi: "200%",
    accent: "from-teal-500/25 via-teal-500/5",
    border: "border-teal-400/30",
    icon: Sparkles,
  },
];

const PLAN_FEATURES = ["24/7 Live Support", "Instant Withdrawal", "Xchain AI Trading", "Real-time Analytics"];

const COMPLIANCE = [
  "Registered with Financial Regulatory Authorities",
  "256-bit SSL Encryption",
  "Cold Storage for Digital Assets",
  "Regular Third-Party Audits",
  "Segregated Client Funds",
  "GDPR Compliant",
];

const DOCUMENTS = [
  {
    icon: Award,
    title: "Broker-Dealer Registration",
    body: "Official Fintech registration certificate as a Broker-Dealer",
  },
  {
    icon: ShieldCheck,
    title: "Money Transmitter License",
    body: "Licensed Money Transmitter certification for financial transactions",
  },
  {
    icon: FileText,
    title: "Investment Adviser (RIA)",
    body: "Registered Investment Adviser certification for portfolio management",
  },
];

const WHY_CHOOSE: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Zap, title: "Lightning Fast", body: "Execute trades in milliseconds with our advanced matching engine." },
  { icon: ShieldCheck, title: "Bank-Grade Security", body: "Your assets are protected with military-grade encryption and cold storage." },
  { icon: BarChart3, title: "Advanced Analytics", body: "Real-time market data and AI-powered insights to inform your decisions." },
  { icon: Globe2, title: "Global Access", body: "Trade from anywhere with support for 150+ countries worldwide." },
  { icon: Lock, title: "Self-Custody", body: "Maintain full control of your assets with non-custodial wallet integration." },
  { icon: Layers, title: "Multi-Asset", body: "Trade crypto, forex, stocks, and commodities all in one place." },
];

function SectionHeading({
  title,
  subtitle,
  badge,
}: {
  title: React.ReactNode;
  subtitle?: string;
  badge?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {badge && (
        <span className="inline-flex items-center rounded-full border border-vx-primary/25 bg-vx-primary/10 px-4 py-1.5 text-xs font-semibold text-vx-primary">
          {badge}
        </span>
      )}
      <h2 className={`${badge ? "mt-5" : ""} text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-tight`}>
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg sm:text-base">{subtitle}</p>}
    </div>
  );
}

const gradient = "bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent";

export default async function HomePage() {
  const user = await getSessionUser().catch(() => null);
  const primaryHref = user ? "/app" : "/register";

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <HeroSlides primaryHref={primaryHref} />

      {/* Direct access + launch buttons + video */}
      <section className="border-y border-white/[0.06] bg-[#0a0a14] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mx-auto max-w-3xl text-base leading-relaxed text-vx-mutedfg sm:text-lg">
            Direct access to high-liquidity markets. Trade Stocks, Forex, and Crypto Futures with up to 100x leverage
            on our institutional matching engine.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/app/trade"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Launch Terminal - Futures <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/app/trade"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-vx-accent/40 px-6 text-sm font-semibold text-vx-accent transition hover:bg-vx-accent/10"
            >
              Launch Terminal - Forex
            </Link>
          </div>
          <Link
            href="https://www.youtube.com/watch?v=pp6S1eZaO6A"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Watch Welcome to VornexChain on YouTube"
            className="group relative mt-10 block overflow-hidden rounded-2xl border border-vx-border bg-black shadow-[0_40px_120px_-40px_rgba(168,85,247,0.35)]"
          >
            <div className="aspect-video">
              <img
                src="/images/video-poster.jpg"
                alt="Welcome to VornexChain"
                className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/50 via-transparent to-black/20">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-vx-primary to-vx-accent text-white shadow-[0_16px_50px_-10px_rgba(168,85,247,0.95)] transition group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </div>
            <span className="absolute bottom-4 left-4 rounded-md bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
              Welcome to VornexChain
            </span>
          </Link>
        </div>
      </section>

      {/* Meet Xchain */}
      <section id="xchain" className="overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Meet <span className={gradient}>Xchain</span>
              </>
            }
            subtitle="Xchain is VornexChain's proprietary artificial intelligence system, designed to revolutionize how you trade and invest. Our advanced neural networks continuously analyze global markets, identify profitable opportunities, and execute strategies with precision that human traders simply can't match."
          />

          <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="grid gap-4 sm:grid-cols-2">
              {XCHAIN_FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border border-vx-border bg-[#12121c] p-5 transition hover:border-vx-primary/40">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${f.color}`}>
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="relative">
              <div className="absolute -inset-8 rounded-full bg-vx-primary/20 blur-3xl" aria-hidden />
              <img
                src="/images/xchain-ai.png"
                alt="Xchain AI neural network"
                className="relative w-full rounded-3xl border border-vx-primary/20 object-cover shadow-[0_40px_120px_-30px_rgba(168,85,247,0.55)]"
              />
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-6 rounded-2xl border border-vx-border bg-gradient-to-r from-vx-primary/[0.12] via-[#12121c] to-vx-accent/[0.12] p-7 sm:p-9 lg:grid-cols-4">
            {XCHAIN_STATS.map(([value, label]) => (
              <div key={label} className="text-center">
                <p className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-2xl font-bold text-transparent sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1.5 text-xs text-vx-mutedfg">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How Xchain combines futures for passive income */}
      <section className="border-y border-white/[0.06] bg-gradient-to-b from-[#0e0b1d] to-[#0a0a14] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                How Xchain Combines <span className={gradient}>Futures</span> for Passive Income
              </>
            }
            subtitle="Xchain leverages advanced futures trading strategies to generate consistent passive income for our users. By combining long and short positions across multiple markets, our AI creates a balanced portfolio that profits regardless of market direction."
          />

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="space-y-3">
                {FUTURES_POINTS.map((p) => (
                  <div key={p.title} className="flex gap-4 rounded-xl border border-vx-border bg-[#12121c]/80 p-4">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${p.color}`}>
                      <p.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{p.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-vx-mutedfg">{p.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href={primaryHref}
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Start Trading Futures <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-vx-border bg-[#12121c] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">Live Futures Performance</h3>
                <span className="rounded-full border border-vx-border bg-vx-bg px-2.5 py-1 text-[10px] text-vx-mutedfg">
                  Last 24h
                </span>
              </div>

              <div className="mt-6 flex h-40 items-end gap-1.5 sm:gap-2">
                {BAR_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-vx-primary/40 to-vx-primary transition-all hover:from-vx-accent/60 hover:to-vx-accent"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5">
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Total Profit</p>
                  <p className="mt-1 font-mono text-sm font-bold text-emerald-400 sm:text-base">+$847.5K</p>
                </div>
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Win Rate</p>
                  <p className="mt-1 font-mono text-sm font-bold text-white sm:text-base">94.2%</p>
                </div>
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Active Trades</p>
                  <p className="mt-1 font-mono text-sm font-bold text-white sm:text-base">1,247</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-emerald-400">+12.5% Today</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-vx-accent/25 bg-vx-accent/10 px-2.5 py-1 text-[10px] font-semibold text-vx-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-vx-accent" /> Auto-Trading Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Investment plans */}
      <section id="plans" className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title="Choose Your Investment Plan"
            subtitle="Start earning passive income today with our flexible investment plans powered by Xchain AI technology."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {PLANS.map((p) => (
              <div
                key={p.name}
                className={`relative flex flex-col rounded-2xl border ${p.border} bg-gradient-to-b ${p.accent} to-[#12121c] p-6 ${p.popular ? "shadow-[0_0_60px_-18px_rgba(168,85,247,0.65)]" : ""}`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-vx-primary to-vx-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Most Popular
                  </span>
                )}
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-vx-primary">
                  <p.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{p.name}</h3>
                <p className="mt-1 font-mono text-sm text-vx-mutedfg">{p.range}</p>

                <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/25 p-4 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-vx-mutedfg">Daily Return</p>
                  <p className="mt-1 bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-3xl font-bold text-transparent">
                    {p.daily}
                  </p>
                </div>

                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-vx-mutedfg">Duration</dt>
                    <dd className="font-semibold text-white">{p.duration}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-vx-mutedfg">Referral Bonus</dt>
                    <dd className="font-semibold text-white">10%</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-vx-mutedfg">Total ROI</dt>
                    <dd className="font-semibold text-vx-accent">{p.roi}</dd>
                  </div>
                </dl>

                <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs text-slate-300">
                  {PLAN_FEATURES.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-vx-primary" /> {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={primaryHref}
                  className={`mt-6 inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
                    p.popular
                      ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90"
                      : "border border-vx-border bg-white/[0.03] text-white hover:border-vx-primary/50"
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-1 text-center text-xs text-vx-mutedfg">
            <p>All plans include instant withdrawals and 24/7 live support. Your investment is managed by our Xchain AI for optimal returns.</p>
            <p>Referral Program: Earn 10% commission on all referral investments across all plans.</p>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="border-y border-white/[0.06] bg-gradient-to-b from-[#0e0b1d] to-[#0a0a14] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Calculate Your <span className={gradient}>Returns</span>
              </>
            }
            subtitle="See exactly how much you can earn with Xchain's automated trading system. Select your plan and investment amount to calculate your potential returns."
          />
          <div className="mt-12">
            <ReturnCalculator />
          </div>
          <p className="mt-6 text-center text-[11px] text-slate-500">
            *Returns are calculated based on selected plan rates. Past performance does not guarantee future results.
          </p>
        </div>
      </section>

      {/* Trade futures & forex */}
      <section id="trade" className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Trade <span className={gradient}>Futures &amp; Forex</span>
              </>
            }
            subtitle="Access global markets with our professional trading terminal. Trade crypto futures, forex pairs, and commodities with institutional-grade tools and execution."
          />
          <div className="mt-12">
            <TradingTerminal />
          </div>
        </div>
      </section>

      {/* Regulated */}
      <section id="regulated" className="border-y border-white/[0.06] bg-[#0c0b18] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Regulated. Compliant.{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-vx-accent bg-clip-text text-transparent">Trusted.</span>
              </>
            }
            subtitle="VornexChain operates under strict regulatory oversight, ensuring your investments are protected by industry-leading security standards and legal compliance."
          />

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {COMPLIANCE.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-vx-border bg-[#12121c] px-4 py-3.5 text-sm text-slate-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> {item}
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {DOCUMENTS.map((d) => (
              <div key={d.title} className="rounded-2xl border border-vx-border bg-[#12121c] p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-vx-primary/15 text-vx-primary">
                  <d.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{d.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{d.body}</p>
                <Link
                  href="/license"
                  className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-vx-primary/40 px-3.5 text-xs font-semibold text-vx-primary transition hover:bg-vx-primary/10"
                >
                  <FileText className="h-3.5 w-3.5" /> View Document
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title="Why Choose VornexChain?"
            subtitle="Built for professional traders, designed for everyone. Experience the future of decentralized finance."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((w) => (
              <div key={w.title} className="rounded-2xl border border-vx-border bg-[#12121c] p-6 transition hover:border-vx-primary/40">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-vx-primary/15 text-vx-primary">
                  <w.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-white/[0.06] bg-gradient-to-b from-[#0e0b1d] to-[#0a0a14] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            badge="Testimonials"
            title={
              <>
                Trusted by Traders <span className={gradient}>Worldwide</span>
              </>
            }
            subtitle="Join thousands of satisfied investors who are earning consistent returns with VornexChain"
          />
          <div className="mt-12">
            <Testimonials />
          </div>
        </div>
      </section>

      <Footer />
      <CookieBanner />

      <Link
        href="/contact"
        aria-label="Chat with support"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-vx-primary to-[#6366f1] text-white shadow-[0_16px_40px_-10px_rgba(168,85,247,0.9)] transition hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-[#0a0a14] bg-emerald-400" />
      </Link>
    </div>
  );
}
