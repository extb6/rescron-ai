import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BarChart3, Clock, Gauge, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { InstrumentChart } from "@/components/markets/InstrumentChart";
import { Sparkline } from "@/components/Sparkline";
import { getSessionUser } from "@/lib/auth";
import { getInstrumentBySlug, CATEGORY_META, INSTRUMENTS, type Category } from "@/lib/instruments";
import { getQuote, getHistory, RANGE_KEYS, quotePrice, type HistoryPoint, type RangeKey } from "@/lib/market";
import { getActiveSymbols } from "@/lib/quotes";
import { compactNum, money } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const inst = getInstrumentBySlug(slug);
  if (!inst) return pageMetadata({ title: "Market not found", description: "Explore live markets on VornexChain.", path: "/markets", noIndex: true });
  return pageMetadata({
    title: `${inst.symbol} — ${inst.shortName}`,
    description: inst.description,
    path: `/markets/${slug}`,
    keywords: [inst.symbol, inst.shortName, `trade ${inst.symbol}`, "live price", inst.category],
  });
}

export default async function InstrumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inst = getInstrumentBySlug(slug);
  if (!inst) notFound();

  const [user, active] = await Promise.all([getSessionUser().catch(() => null), getActiveSymbols()]);
  if (active && !active.has(inst.symbol)) notFound();

  const now = Date.now();
  const quote = getQuote(inst.symbol, now);
  const histories = Object.fromEntries(
    RANGE_KEYS.map((key) => [key, getHistory(inst, key, now)]),
  ) as Record<RangeKey, HistoryPoint[]>;

  const related = INSTRUMENTS.filter((i) => i.category === inst.category && i.symbol !== inst.symbol).slice(0, 4);
  const catMeta = CATEGORY_META[inst.category as Category];
  const featureHref = `/features/${catMeta?.feature ?? "stocks-etfs"}`;
  const isForex = inst.category === "Forex";
  const rangeSpan = Math.max(quote.high24h - quote.low24h, 1e-9);
  const rangePos = Math.min(100, Math.max(0, ((quote.price - quote.low24h) / rangeSpan) * 100));

  return (
    <div className="min-h-screen bg-ink-950">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <main className="relative overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container-x relative py-8 sm:py-10">
          <Link href="/markets" className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> All markets
          </Link>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex items-start gap-4">
              <span
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-sm font-bold"
                style={{ backgroundColor: `${inst.color}1F`, color: inst.color }}
              >
                {inst.badge}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">{inst.name}</h1>
                  <span className="badge border-white/10 bg-white/[0.04] text-slate-400">{inst.symbol}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-400">
                  {inst.exchange} · <Link href={featureHref} className="text-brand-bright hover:underline">{inst.category}</Link>
                </p>
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <p className="num font-mono text-3xl font-semibold text-white sm:text-4xl">
                    {quotePrice(quote.price, quote)}
                  </p>
                  <span
                    className={`num mb-1 rounded-lg border px-2 py-1 font-mono text-xs font-semibold ${
                      quote.changePct >= 0
                        ? "border-up/25 bg-up/10 text-up"
                        : "border-down/25 bg-down/10 text-down"
                    }`}
                  >
                    {quote.changePct >= 0 ? "+" : ""}
                    {quote.changePct.toFixed(2)}% today
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link href={user ? `/app/trade/${inst.slug}` : "/register"} className="btn-primary h-11 px-5">
                {user ? "Trade this market" : "Open account to trade"} <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href="/features" className="btn-secondary h-11 px-5">
                How it works
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <div className="card p-5 sm:p-6">
              <InstrumentChart histories={histories} positive={quote.changePct >= 0} decimals={inst.decimals} height={360} kind="price" />

              <div className="mt-6 grid gap-5 border-t border-white/[0.06] pt-5 sm:grid-cols-[1.6fr_1fr_1fr]">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    <span>24h low</span>
                    <span>24h high</span>
                  </div>
                  <div className="relative mt-2.5 h-1.5 rounded-full bg-white/[0.06]">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand/40 to-brand"
                      style={{ width: `${rangePos}%` }}
                    />
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-ink-900 bg-white"
                      style={{ left: `calc(${rangePos}% - 6px)` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
                    <span>{quotePrice(quote.low24h, quote)}</span>
                    <span>{quotePrice(quote.high24h, quote)}</span>
                  </div>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Fee per side</p>
                  <p className="num mt-2 font-mono text-sm font-semibold text-slate-200">0.05%</p>
                  <p className="mt-1 text-[11px] text-slate-500">Of notional, no hidden spread</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">Risk model</p>
                  <p className="mt-2 text-sm font-semibold text-slate-200">Isolated margin</p>
                  <p className="mt-1 text-[11px] text-slate-500">Liquidation shown before entry</p>
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <div className="card p-5">
                <h2 className="text-sm font-semibold text-white">Key statistics</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    ["24h high", quotePrice(quote.high24h, quote)],
                    ["24h low", quotePrice(quote.low24h, quote)],
                    ["24h volume", quote.volume24h ? `$${compactNum(quote.volume24h)}` : "—"],
                    ["Market cap", quote.marketCap ? `$${compactNum(quote.marketCap)}` : "—"],
                    ["Max leverage", `${inst.maxLeverage}×`],
                    ["Contract size", inst.contract],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 border-b border-white/[0.05] pb-3 last:border-0 last:pb-0">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="num font-mono text-xs font-semibold text-slate-200">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="card p-5">
                <h2 className="text-sm font-semibold text-white">About {inst.shortName}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{inst.description}</p>
                {inst.meta && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {inst.meta.map((m) => (
                      <div key={m.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">{m.label}</p>
                        <p className="num mt-1 font-mono text-xs font-semibold text-slate-200">{m.value}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Gauge, title: "Leverage up to", body: `${inst.maxLeverage}× isolated margin`, href: featureHref },
              { icon: ShieldCheck, title: "Risk preview", body: "Liquidation price shown before you confirm", href: "/features/margin-trading" },
              { icon: Clock, title: "Settlement", body: "Instant to available balance on close", href: "/features" },
              { icon: BarChart3, title: "Market type", body: `${inst.category} · ${inst.exchange}`, href: "/markets" },
            ].map((item) => (
              <Link key={item.title} href={item.href} className="card card-hover p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-brand-bright">
                  <item.icon className="h-4 w-4" />
                </span>
                <p className="mt-3.5 text-[13px] font-semibold text-white">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.body}</p>
              </Link>
            ))}
          </div>

          {related.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">More in {inst.category}</h2>
                <Link href={`/markets?category=${inst.category}`} className="text-xs font-semibold text-brand-bright hover:underline">
                  View all
                </Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((r) => {
                  const rq = getQuote(r.symbol, now);
                  return (
                    <Link key={r.symbol} href={`/markets/${r.slug}`} className="card card-hover p-4">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-bold"
                            style={{ backgroundColor: `${r.color}1F`, color: r.color }}
                          >
                            {r.badge}
                          </span>
                          <span className="text-sm font-semibold text-white">{r.symbol}</span>
                        </span>
                        <Sparkline data={rq.sparkline} positive={rq.changePct >= 0} width={60} height={22} />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="num font-mono text-sm text-slate-200">{quotePrice(rq.price, rq)}</span>
                        <span className={`num font-mono text-xs font-semibold ${rq.changePct >= 0 ? "text-up" : "text-down"}`}>
                          {rq.changePct >= 0 ? "+" : ""}
                          {rq.changePct.toFixed(2)}%
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteExtras />
      <Footer />
    </div>
  );
}
