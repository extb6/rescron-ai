import Link from "next/link";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/site/JsonLd";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, HelpCircle } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { Reveal } from "@/components/site/Reveal";
import { Sparkline } from "@/components/Sparkline";
import { FeatureDemo } from "@/components/features/FeatureDemo";
import { getSessionUser } from "@/lib/auth";
import { FEATURES, getFeature } from "@/lib/features";
import { getInstrument } from "@/lib/instruments";
import { getQuote, quotePrice } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) return pageMetadata({ title: "Feature not found", description: "Explore VornexChain features.", path: "/features", noIndex: true });
  return pageMetadata({
    title: `${feature.name} — ${feature.tagline}`,
    description: feature.short,
    path: `/features/${slug}`,
    keywords: [feature.name, feature.badge, feature.tagline, "VornexChain features"],
  });
}

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const feature = getFeature(slug);
  if (!feature) notFound();

  const user = await getSessionUser().catch(() => null);
  const now = Date.now();
  const markets = feature.symbols
    .map((symbol) => getInstrument(symbol))
    .filter((inst): inst is NonNullable<typeof inst> => Boolean(inst))
    .map((inst) => ({ inst, quote: getQuote(inst.symbol, now) }));

  const lead = markets[0];
  const related = feature.related.map((s) => getFeature(s)).filter((f): f is NonNullable<typeof f> => Boolean(f));
  const categoryParam = lead ? `?category=${lead.inst.category}` : "";

  return (
    <div className="min-h-screen bg-ink-950">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Features", path: "/features" },
            { name: feature.name, path: `/features/${slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: feature.name,
            description: feature.short,
            url: `https://www.vornexchain.pro/features/${slug}`,
            isPartOf: { "@id": "https://www.vornexchain.pro/#website" },
          },
        ]}
      />
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <main className="relative overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-40 top-0 h-[460px] w-[460px] rounded-full opacity-[0.16] blur-[120px]"
          style={{ background: feature.accent }}
          aria-hidden="true"
        />

        {/* Hero */}
        <section className="relative pb-16 pt-8 sm:pb-20 sm:pt-10">
          <div className="container-x relative">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Link href="/features" className="inline-flex items-center gap-1.5 transition hover:text-white">
                <ArrowLeft className="h-3.5 w-3.5" /> All features
              </Link>
              <span className="text-slate-700">/</span>
              <span className="text-slate-300">{feature.name}</span>
            </div>

            <div className="mt-7 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[56px]">
                  {feature.name}
                </h1>
                <p className="mt-3 text-lg font-medium text-slate-200 sm:text-xl">{feature.tagline}</p>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400">{feature.description}</p>

                <div className="mt-7 grid max-w-lg grid-cols-3 gap-3">
                  {feature.stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-3">
                      <p className="num font-mono text-lg font-semibold text-white">{s.value}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href={user ? `/app/trade${categoryParam}` : "/register"} className="btn-primary h-12 px-6 text-[15px]">
                    {user ? "Open trading terminal" : "Start trading"} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="#demo" className="btn-secondary h-12 px-6 text-[15px]">
                    Try the simulator
                  </Link>
                </div>
              </div>

              {/* Snapshot card */}
              <div className="relative">
                <div
                  className="absolute -inset-3 rounded-[28px] opacity-20 blur-2xl"
                  style={{ background: `linear-gradient(135deg, ${feature.accent}, transparent 70%)` }}
                  aria-hidden="true"
                />
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/80 p-5 shadow-panel backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Feature snapshot
                    </p>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-up">
                      <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-up" /> live
                    </span>
                  </div>

                  {lead ? (
                    <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl text-[11px] font-bold"
                            style={{ backgroundColor: `${lead.inst.color}1F`, color: lead.inst.color }}
                          >
                            {lead.inst.badge}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-white">{lead.inst.symbol}</p>
                            <p className="text-[11px] text-slate-500">{lead.inst.exchange}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="num font-mono text-lg font-semibold text-white">
                            {quotePrice(lead.quote.price, lead.quote)}
                          </p>
                          <p className={`num font-mono text-[11px] font-semibold ${lead.quote.changePct >= 0 ? "text-up" : "text-down"}`}>
                            {lead.quote.changePct >= 0 ? "+" : ""}
                            {lead.quote.changePct.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <Sparkline
                          data={lead.quote.sparkline}
                          positive={lead.quote.changePct >= 0}
                          width={420}
                          height={64}
                          className="h-16 w-full"
                          strokeWidth={2}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-4 space-y-2.5">
                    {feature.specs.slice(0, 4).map((spec) => (
                      <div key={spec.label} className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-2.5">
                        <span className="text-[11px] text-slate-500">{spec.label}</span>
                        <span className="num max-w-[62%] text-right font-mono text-[11px] font-semibold text-slate-200">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3 text-[11px] leading-relaxed text-slate-400">
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: feature.accent }} strokeWidth={3} />
                    Works with the same account balance and portfolio as every other feature.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="relative border-y border-white/[0.06] bg-ink-900/30 py-16 sm:py-20">
          <div className="container-x">
            <div className="max-w-2xl">
              <p className="eyebrow">What you get</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[38px] sm:leading-[1.1]">
                Built for the way you actually trade.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {feature.highlights.map((h, i) => (
                <Reveal key={h.title} delay={i * 70}>
                  <div className="card card-hover h-full p-5">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl border"
                      style={{ borderColor: `${feature.accent}30`, background: `${feature.accent}12`, color: feature.accent }}
                    >
                      <h.icon className="h-[18px] w-[18px]" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold text-white">{h.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{h.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive demo */}
        <section id="demo" className="relative scroll-mt-24 py-16 sm:py-24">
          <div className="container-x">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <p className="eyebrow">Interactive simulator</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px] sm:leading-[1.1]">
                Play with the mechanics. No account needed.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
                This is the same maths the live ticket uses. Move the controls and watch margin, exposure and P&amp;L respond.
              </p>
            </div>
            <Reveal>
              <FeatureDemo kind={feature.demo} config={feature.demoConfig} accent={feature.accent} />
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-white/[0.06] bg-ink-900/30 py-16 sm:py-20">
          <div className="container-x">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className="eyebrow">Workflow</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[38px] sm:leading-[1.1]">
                  How {feature.name.toLowerCase()} works here.
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
                  Four steps from idea to settlement. Every step is mirrored on the user dashboard and visible to the
                  admin console for oversight.
                </p>
              </div>
              <ol className="relative space-y-4">
                {feature.steps.map((step, i) => (
                  <Reveal key={step.title} delay={i * 70}>
                    <li className="relative flex gap-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
                      <div className="flex flex-col items-center">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold"
                          style={{ background: `${feature.accent}18`, color: feature.accent }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {i < feature.steps.length - 1 && (
                          <span className="mt-2 hidden h-full w-px flex-1 bg-gradient-to-b from-white/15 to-transparent sm:block" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-white">{step.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{step.body}</p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Markets */}
        <section className="py-16 sm:py-20">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Markets in this feature</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[38px]">
                  Live {feature.name.toLowerCase()} markets.
                </h2>
              </div>
              <Link href={`/markets${categoryParam}`} className="btn-secondary h-10 shrink-0 px-4 text-xs">
                Open full market board <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {markets.map(({ inst, quote }) => (
                <Link key={inst.symbol} href={`/markets/${inst.slug}`} className="card card-hover p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-[11px] font-bold"
                        style={{ backgroundColor: `${inst.color}1F`, color: inst.color }}
                      >
                        {inst.badge}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{inst.symbol}</p>
                        <p className="text-[11px] text-slate-500">{inst.shortName}</p>
                      </div>
                    </div>
                    <Sparkline data={quote.sparkline} positive={quote.changePct >= 0} width={72} height={28} />
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="num font-mono text-xl font-semibold text-white">{quotePrice(quote.price, quote)}</p>
                      <p className={`num mt-0.5 font-mono text-[11px] font-semibold ${quote.changePct >= 0 ? "text-up" : "text-down"}`}>
                        {quote.changePct >= 0 ? "+" : ""}
                        {quote.changePct.toFixed(2)}% today
                      </p>
                    </div>
                    <span className="badge border-white/10 bg-white/[0.03] text-[10px] text-slate-400">
                      {inst.maxLeverage}× max
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Specs + FAQ */}
        <section className="border-y border-white/[0.06] bg-ink-900/30 py-16 sm:py-20">
          <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="eyebrow">Specifications</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[36px]">
                The fine print, in plain view.
              </h2>
              <dl className="mt-7 space-y-3">
                {feature.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col justify-between gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <dt className="text-xs text-slate-500">{spec.label}</dt>
                    <dd className="num font-mono text-xs font-semibold text-slate-200 sm:text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <p className="eyebrow">Questions</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[36px]">
                {feature.name} FAQ
              </h2>
              <div className="mt-7 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {feature.faqs.map((faq) => (
                  <details key={faq.q} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-slate-100 [&::-webkit-details-marker]:hidden">
                      {faq.q}
                      <HelpCircle className="h-4 w-4 shrink-0 text-slate-600 transition group-open:text-brand-bright" />
                    </summary>
                    <p className="mt-3 pr-6 text-sm leading-relaxed text-slate-400">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="py-16 sm:py-20">
            <div className="container-x">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">Pairs well with</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.slug} href={`/features/${r.slug}`} className="card card-hover group flex items-center gap-4 p-5">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                      style={{ borderColor: `${r.accent}30`, background: `${r.accent}12`, color: r.accent }}
                    >
                      <r.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{r.name}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{r.short}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition group-hover:text-brand-bright" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06] py-16 sm:py-20">
          <div className="container-x">
            <div className="relative overflow-hidden rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/15 via-ink-900 to-ink-900 px-6 py-12 text-center sm:px-12">
              <h2 className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
                Ready to try {feature.name.toLowerCase()}?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400">
                Open an account, fund your balance and trade this feature from the same dashboard as every other market.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn-primary h-12 px-7">
                  Open free account <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/features" className="btn-secondary h-12 px-7">
                  Explore all features
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteExtras />
      <Footer />
    </div>
  );
}
