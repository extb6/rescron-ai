import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Globe2,
  HeartHandshake,
  Mail,
  MapPin,
  Network,
  Phone,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "About VornexChain — Our team, offices and data centres",
  description:
    "Learn about VornexChain: our mission, leadership and teams, London head office, global data centres, roadmap and the technology behind our all-in-one financial ecosystem.",
  path: "/about",
  keywords: ["About VornexChain", "VornexChain team", "VornexChain offices", "data centres", "company roadmap"],
});

const STATS = [
  { value: "150+", label: "Countries served" },
  { value: "40+", label: "Markets and instruments" },
  { value: "79", label: "Languages supported" },
  { value: "24/7", label: "Live support" },
];

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Security first",
    body: "Segregated client funds, encrypted data and continuous monitoring sit at the core of every product we ship.",
  },
  {
    icon: Sparkles,
    title: "Radical transparency",
    body: "Clear fees, visible trade history and a full ledger for every movement in and out of your account.",
  },
  {
    icon: Cpu,
    title: "Engineering excellence",
    body: "Low-latency infrastructure, real-time market data and automated settlement built for reliability.",
  },
  {
    icon: HeartHandshake,
    title: "Client obsession",
    body: "A human support team on live chat, email and tickets — around the clock, on every page.",
  },
];

const TEAMS = [
  {
    name: "Executive Office",
    focus: "Strategy, governance and global partnerships",
    initials: "EO",
    color: "from-brand to-neon-violet",
    size: "18 specialists",
  },
  {
    name: "Trading & Markets",
    focus: "Execution, liquidity and market operations",
    initials: "TM",
    color: "from-emerald-400 to-cyan-500",
    size: "34 specialists",
  },
  {
    name: "Platform Engineering",
    focus: "Terminal, payments and core infrastructure",
    initials: "PE",
    color: "from-sky-400 to-indigo-500",
    size: "42 engineers",
  },
  {
    name: "Data & AI",
    focus: "Xchain models, risk signals and SpotGride strategies",
    initials: "DA",
    color: "from-fuchsia-400 to-pink-500",
    size: "21 researchers",
  },
  {
    name: "Risk & Compliance",
    focus: "KYC, AML screening, audits and client protection",
    initials: "RC",
    color: "from-amber-400 to-orange-500",
    size: "16 specialists",
  },
  {
    name: "Client Success",
    focus: "Live chat, tickets, onboarding and education",
    initials: "CS",
    color: "from-rose-400 to-red-500",
    size: "28 advisors",
  },
];

const GALLERY = [
  {
    src: "/images/about/gallery-trading.jpg",
    title: "Trading floor",
    caption: "Our London dealing desk monitors execution and liquidity across every listed market.",
  },
  {
    src: "/images/about/gallery-ops.jpg",
    title: "Operations centre",
    caption: "24/7 infrastructure and security monitoring with redundant connectivity.",
  },
  {
    src: "/images/about/gallery-lounge.jpg",
    title: "Client lounge",
    caption: "A space for verified clients and institutional partners at our head office.",
  },
  {
    src: "/images/about/team.jpg",
    title: "Product & engineering",
    caption: "Cross-functional squads shipping new features every week.",
  },
];

const ROADMAP = [
  {
    period: "2024 · Q1",
    title: "Founded in London",
    body: "VornexChain is established with a simple goal: bring institutional-grade execution and automation to every investor.",
    status: "Completed",
    icon: Building2,
  },
  {
    period: "2024 · Q4",
    title: "Multi-asset trading terminal",
    body: "Launched live market data, charting and long/short execution across stocks, ETFs, bonds, commodities, crypto, forex and futures.",
    status: "Completed",
    icon: TrendingUp,
  },
  {
    period: "2025 · Q2",
    title: "SpotGride Bots",
    body: "Introduced managed strategies with defined cycles, scheduled payouts and transparent performance tracking.",
    status: "Completed",
    icon: Cpu,
  },
  {
    period: "2025 · Q4",
    title: "Trade Portfolio terminals",
    body: "Released dedicated Forex, Margin and Futures accounts with duration-based trades and automatic settlement.",
    status: "Completed",
    icon: Target,
  },
  {
    period: "2026 · Q4",
    title: "Global platform expansion",
    body: "Added 79-language translation, KYC feature gating, fund recovery tracking, the Ambassador programme and new data centre capacity.",
    status: "Completed",
    icon: Globe2,
  },
  {
    period: "2027 · Q1",
    title: "Mobile trading experience",
    body: "Native iOS and Android apps with biometric login, push notifications and full portfolio management on the go.",
    status: "In progress",
    icon: Rocket,
  },
  {
    period: "2027 · Q2",
    title: "Institutional API & copy network",
    body: "Programmatic access for partners plus a curated network of verified strategy providers.",
    status: "Planned",
    icon: Network,
  },
];

const DATACENTRES = [
  {
    city: "London, United Kingdom",
    role: "Primary production facility",
    details: "Carrier-neutral colocation with redundant power, cooling and dual network paths.",
  },
  {
    city: "Frankfurt, Germany",
    role: "Disaster recovery & replication",
    details: "Real-time encrypted replication of databases, ledgers and backups across regions.",
  },
];

const OFFICES = [
  { label: "Head office", value: "1 Canada Square, Canary Wharf, London" },
  { label: "Client reception", value: "Monday – Friday · 08:00 – 18:00 GMT" },
  { label: "Compliance desk", value: "By appointment for verified clients" },
];

export default async function AboutPage() {
  const [user, config, sectors] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
  ]);
  const address = config?.address || OFFICES[0].value;
  const location = config?.location || "London, United Kingdom";
  const email = config?.email || "support@vornexchain.pro";
  const phone = config?.phone || "+1 (555) 010-2040";
  const primaryHref = user ? "/app" : "/register";

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar
        loggedIn={Boolean(user)}
        isAdmin={user?.role === "admin"}
        logo={config?.favicon || "/icon.png"}
        companyName={config?.companyName}
        sectors={sectors}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-0 h-96 w-[560px] rounded-full bg-vx-primary/20 blur-[130px]" />
        <div aria-hidden className="pointer-events-none absolute -right-32 bottom-0 h-80 w-[460px] rounded-full bg-vx-accent/15 blur-[130px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <nav className="flex items-center gap-1.5 text-[11px] text-slate-500" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <span className="text-slate-300">About us</span>
            </nav>
            <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-vx-primary">
              About VornexChain
            </p>
            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-[56px]">
              We build the infrastructure behind{" "}
              <span className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">
                modern investing.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
              VornexChain is an all-in-one financial ecosystem that combines autonomous SpotGride Bot management with
              direct access to global markets — stocks, ETFs, bonds, commodities, crypto, forex, futures and margin
              trading — from a single account.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={primaryHref} className="btn-primary h-11 px-5 text-sm">
                {user ? "Open dashboard" : "Open free account"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/plans" className="btn-ghost h-11 px-5 text-sm">
                Explore plans
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-neon-lime" /> Regulated operating entities</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 className="h-3.5 w-3.5 text-vx-accent" /> Clients in 150+ countries</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-neon-amber" /> 24/7 human support</span>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
              <img
                src="/images/about/head-office.jpg"
                alt="VornexChain head office at Canary Wharf, London"
                className="h-[300px] w-full object-cover sm:h-[380px] lg:h-[430px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="vx-on-image font-mono text-[10px] uppercase tracking-[0.18em] text-vx-accent">Global headquarters</p>
                  <p className="vx-on-image mt-1 text-lg font-bold text-white">Canary Wharf, London</p>
                </div>
                <span className="vx-on-image rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                  Est. 2024
                </span>
              </div>
            </div>
            <div className="absolute -top-5 -left-4 hidden rounded-2xl border border-white/10 bg-ink-850/95 px-4 py-3 shadow-xl backdrop-blur sm:block">
              <p className="flex items-center gap-2 text-xs font-semibold text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-neon-lime/15 text-neon-lime">
                  <Server className="h-3.5 w-3.5" />
                </span>
                99.99% platform uptime
              </p>
              <p className="mt-1 text-[10px] text-slate-500">Dual-region data centres</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-white/[0.06] px-4 py-8 sm:px-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-4 text-center">
              <p className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-2xl font-black text-transparent sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission + what we offer */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <p className="eyebrow">Who we are</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Our mission</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-vx-mutedfg sm:text-[15px]">
              <p>
                We believe professional-grade trading tools should not be reserved for institutions. Our mission is to
                put institutional execution, transparent pricing and intelligent automation in the hands of every
                investor.
              </p>
              <p>
                From a single dashboard you can allocate capital to managed SpotGride strategies, open leveraged
                positions across asset classes, and move funds between your wallet and the markets without friction.
              </p>
              <p>
                Our teams in London work alongside a global network of liquidity partners, custody providers and
                compliance specialists so that every feature we release is fast, secure and accountable.
              </p>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {VALUES.map((v) => (
                <div key={v.title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <v.icon className="h-5 w-5 text-vx-primary" />
                  <p className="mt-3 text-sm font-semibold text-white">{v.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{v.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-vx-primary/20 bg-gradient-to-br from-vx-primary/[0.12] via-ink-850 to-vx-accent/[0.08] p-6 sm:p-7">
              <p className="eyebrow">What we offer</p>
              <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">One account. Every market.</h2>
              <ul className="mt-5 space-y-3">
                {[
                  "SpotGride Bots with defined cycles and scheduled profit accrual",
                  "A multi-asset trading terminal with isolated margin and 40+ markets",
                  "Dedicated Forex, Margin and Futures trade accounts",
                  "Internal transfers, referral rewards, loyalty levels and bonus campaigns",
                  "KYC-verified accounts with feature gating and a full audit trail",
                  "Fund recovery requests with step-by-step progress tracking",
                  "Human-reviewed deposits and payouts with complete ledger history",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vx-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vx-accent">Technology</p>
                <p className="mt-2 text-sm font-semibold text-white">Xchain engine</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Our proprietary engine monitors global markets around the clock, combining technical, fundamental and
                  risk signals to manage exposure and automate settlement.
                </p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vx-accent">Compliance</p>
                <p className="mt-2 text-sm font-semibold text-white">Built for trust</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Segregated client funds, encrypted data in transit and at rest, regular third-party reviews and a
                  compliance programme designed around transparency and responsible market conduct.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Head office */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="order-2 lg:order-1">
            <p className="eyebrow">Visit us</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Our head office</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-vx-mutedfg">
              Our headquarters sits in the heart of London&apos;s Canary Wharf financial district. From here our trading,
              compliance and client teams coordinate operations across global markets and time zones.
            </p>
            <div className="mt-7 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-ink-850 px-4 py-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-vx-primary" />
                <div>
                  <p className="text-xs font-semibold text-white">{location}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{address}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <a href={`mailto:${email}`} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-850 px-4 py-3.5 transition hover:border-vx-primary/40">
                  <Mail className="h-4 w-4 shrink-0 text-vx-accent" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Email</p>
                    <p className="truncate text-xs font-medium text-slate-200">{email}</p>
                  </div>
                </a>
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-ink-850 px-4 py-3.5 transition hover:border-vx-primary/40">
                  <Phone className="h-4 w-4 shrink-0 text-vx-accent" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">Phone</p>
                    <p className="truncate text-xs font-medium text-slate-200">{phone}</p>
                  </div>
                </a>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {OFFICES.map((o) => (
                <div key={o.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">{o.label}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{o.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-3xl border border-white/10">
              <img
                src="/images/about/head-office.jpg"
                alt="VornexChain head office building in Canary Wharf, London"
                className="h-[320px] w-full object-cover sm:h-[420px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 backdrop-blur">
                <p className="vx-on-image-muted text-[10px] uppercase tracking-[0.16em] text-slate-300">Head office</p>
                <p className="vx-on-image text-sm font-semibold text-white">1 Canada Square, London</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Data centres */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="relative overflow-hidden rounded-3xl border border-white/10">
              <img
                src="/images/about/data-centre.jpg"
                alt="VornexChain data centre server racks"
                className="h-[320px] w-full object-cover sm:h-[420px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 backdrop-blur">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime/70" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-neon-lime" />
                </span>
                <span className="vx-on-image text-xs font-semibold text-white">All systems operational</span>
              </div>
            </div>
          </div>
          <div>
            <p className="eyebrow">Infrastructure</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Our data centres</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-vx-mutedfg">
              Trading and payments demand infrastructure that never sleeps. Our platform runs in carrier-neutral data
              centres with redundant power, cooling and network paths, replicated across regions for resilience.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                { icon: Server, title: "Dual-region hosting", body: "Primary and disaster recovery facilities with real-time encrypted replication." },
                { icon: ShieldCheck, title: "Defence in depth", body: "Network segmentation, encryption at rest and in transit, and continuous intrusion monitoring." },
                { icon: Clock, title: "24/7 operations", body: "Engineers and security teams monitor systems around the clock from our operations centre." },
                { icon: Network, title: "Low-latency connectivity", body: "Multiple Tier-1 carriers and direct market data feeds keep execution fast and stable." },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <f.icon className="h-4 w-4 text-vx-accent" />
                  <p className="mt-2.5 text-sm font-semibold text-white">{f.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {DATACENTRES.map((dc) => (
                <div key={dc.city} className="rounded-2xl border border-vx-primary/20 bg-vx-primary/[0.06] px-4 py-3.5">
                  <p className="text-xs font-semibold text-white">{dc.city}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-vx-accent">{dc.role}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{dc.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Teams */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="eyebrow">Our people</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">The teams behind VornexChain</h2>
            <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg">
              More than 150 specialists across six disciplines design, build, monitor and support the platform every day.
              We work as one team with a shared obsession: making complex markets simple and safe for our clients.
            </p>
          </div>

          <div className="mt-9 overflow-hidden rounded-3xl border border-white/10">
            <img
              src="/images/about/team.jpg"
              alt="The VornexChain team collaborating in the London office"
              className="h-[240px] w-full object-cover sm:h-[360px]"
              loading="lazy"
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAMS.map((team) => (
              <div key={team.name} className="rounded-2xl border border-white/[0.07] bg-ink-850 p-5 transition hover:border-vx-primary/30">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${team.color} text-sm font-bold text-white`}>
                    {team.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{team.name}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{team.size}</p>
                  </div>
                </div>
                <p className="mt-3.5 text-xs leading-relaxed text-slate-400">{team.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Inside VornexChain</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Gallery</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-vx-mutedfg">
                A look inside our offices, dealing floor and operations centre.
              </p>
            </div>
            <Link href="/contact" className="inline-flex items-center gap-1.5 text-xs font-semibold text-vx-accent hover:underline">
              Get in touch <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {GALLERY.map((g, i) => (
              <figure
                key={g.title}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 ${i === 0 ? "sm:col-span-2" : ""}`}
              >
                <img
                  src={g.src}
                  alt={g.title}
                  className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${i === 0 ? "h-[260px] sm:h-[360px]" : "h-[220px] sm:h-[260px]"}`}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="vx-on-image text-sm font-semibold text-white">{g.title}</p>
                  <p className="vx-on-image-muted mt-0.5 max-w-lg text-[11px] leading-relaxed text-slate-300">{g.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <p className="eyebrow">Where we are going</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Our roadmap</h2>
            <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg">
              We ship continuously. Here is how the platform has evolved and what we are building next.
            </p>
          </div>

          <ol className="relative mt-10 space-y-0 border-l border-white/10 pl-6 sm:pl-8">
            {ROADMAP.map((item, i) => {
              const done = item.status === "Completed";
              const active = item.status === "In progress";
              return (
                <li key={item.title} className="relative pb-9 last:pb-0">
                  <span
                    className={`absolute -left-[35px] flex h-8 w-8 items-center justify-center rounded-full border sm:-left-[43px] ${
                      done
                        ? "border-neon-lime/40 bg-neon-lime/15 text-neon-lime"
                        : active
                          ? "border-vx-primary/50 bg-vx-primary/20 text-vx-primary"
                          : "border-white/15 bg-ink-850 text-slate-500"
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="rounded-2xl border border-white/[0.07] bg-ink-850 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-vx-accent">{item.period}</span>
                      <span
                        className={`badge text-[9px] ${
                          done
                            ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                            : active
                              ? "border-vx-primary/30 bg-vx-primary/10 text-vx-primary"
                              : "border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">{item.body}</p>
                  </div>
                  {i < ROADMAP.length - 1 && <span aria-hidden className="absolute -bottom-1 left-0 h-0.5 w-full bg-transparent" />}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl border border-vx-primary/25 bg-gradient-to-br from-vx-primary/20 via-ink-850 to-vx-accent/15 px-6 py-12 text-center sm:px-12">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-vx-primary/25 blur-[100px]" />
            <div className="relative">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vx-accent">Join us</p>
              <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
                Ready to experience the future of trading?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-vx-mutedfg">
                Open an account in minutes, explore managed SpotGride Bots and trade 40+ markets from one dashboard.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href={primaryHref} className="btn-primary h-11 px-6 text-sm">
                  {user ? "Open dashboard" : "Open free account"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-ghost h-11 px-6 text-sm">
                  Contact our team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteExtras />
      <Footer
        companyName={config?.companyName}
        logo={config?.favicon || "/icon.png"}
        description={config?.description}
        socials={config?.socials}
        email={config?.email}
      />
    </div>
  );
}
