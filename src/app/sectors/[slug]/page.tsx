import Link from "next/link";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/site/JsonLd";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Check, ChevronRight, Layers, Lock, Sparkles } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getSector } from "@/lib/sectors";
import { getPlans, getSectorSettings, planAmountLabel, payoutFrequencyLabel } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) return pageMetadata({ title: "Trade Sector", description: "Explore VornexChain trade sectors.", path: "/sectors", noIndex: true });
  return pageMetadata({
    title: `${sector.name} — Trade Sector`,
    description: sector.short,
    path: `/sectors/${slug}`,
    keywords: [sector.name, `${sector.name} trading`, `${sector.name} plans`, sector.tagline],
  });
}

export default async function SectorDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) notFound();

  const [user, config, sectors, plans, rows] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getPlans(slug).catch(() => []),
    getSectorSettings().catch(() => []),
  ]);
  const row = rows.find((r) => r.slug === slug);
  const minLevel = row?.min_level ?? sector.minLevel;
  const Icon = sector.icon;
  const description = row?.description || sector.description;
  const tagline = row?.tagline || sector.tagline;

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Trade Sectors", path: "/trade-sectors" },
            { name: sector.name, path: `/sectors/${slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `${sector.name} Trading`,
            description: sector.short,
            provider: { "@type": "Organization", name: "VornexChain", url: "https://www.vornexchain.pro" },
            areaServed: "Worldwide",
            url: `https://www.vornexchain.pro/sectors/${slug}`,
          },
        ]}
      />
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-16 sm:px-6 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-28 left-1/4 h-80 w-[560px] rounded-full opacity-25 blur-[120px]" style={{ background: sector.accent }} />
        </div>
        <div className="relative mx-auto max-w-5xl">
          <nav className="flex items-center gap-1.5 text-[11px] text-slate-500" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/trade-sectors" className="hover:text-white">Trade Sectors</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-300">{sector.name}</span>
          </nav>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10" style={{ background: `${sector.accent}22`, color: sector.accent }}>
                  <Icon className="h-7 w-7" />
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-300">
                  {sector.badge} sector
                </span>
              </div>
              <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl">{row?.name || sector.name}</h1>
              <p className="mt-3 text-base font-medium" style={{ color: sector.accent }}>{tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg sm:text-base">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={user ? "/app/plans" : "/register"}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {user ? "Choose a plan" : "Start investing"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/plans"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-vx-border px-6 text-sm font-semibold text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
              >
                All plans
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {sector.stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-vx-border bg-ink-850 px-4 py-3.5">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{s.label}</p>
                <p className="mt-1 font-mono text-sm font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div className={`mt-6 flex flex-wrap items-center gap-3 rounded-2xl border px-5 py-4 ${minLevel > 0 ? "border-neon-amber/30 bg-neon-amber/[0.07]" : "border-emerald-400/25 bg-emerald-400/[0.06]"}`}>
            {minLevel > 0 ? (
              <>
                <Lock className="h-5 w-5 shrink-0 text-neon-amber" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">Requires loyalty level {minLevel}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    You need to reach loyalty level {minLevel} before activating plans in this sector. Complete missions and refer friends to level up.
                  </p>
                </div>
                <Link href={user ? "/app/referrals" : "/register"} className="btn-ghost shrink-0 px-4 py-2 text-xs">
                  How to level up
                </Link>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-white">Open to every verified member</p>
                  <p className="mt-0.5 text-xs text-slate-400">No minimum loyalty level is required to activate plans in this sector.</p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">What this sector offers</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sector.highlights.map((h) => (
              <div key={h.title} className="rounded-2xl border border-vx-border bg-ink-850 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${sector.accent}1f`, color: sector.accent }}>
                  <h.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{h.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-vx-mutedfg">{h.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works + specs */}
      <section className="border-y border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">How it works</h2>
            <ol className="mt-7 space-y-4">
              {sector.steps.map((step, i) => (
                <li key={step.title} className="flex gap-4 rounded-2xl border border-vx-border bg-ink-850 p-5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-white" style={{ background: `${sector.accent}30` }}>
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-vx-mutedfg">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Sector specs</h2>
            <dl className="mt-7 divide-y divide-white/[0.06] rounded-2xl border border-vx-border bg-ink-850 px-5">
              {sector.specs.map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                  <dt className="text-vx-mutedfg">{s.label}</dt>
                  <dd className="text-right font-semibold text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vx-primary">
                <Layers className="h-3 w-3" /> Sector plans
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">{sector.name} auto trading plans</h2>
            </div>
            <Link href="/plans" className="inline-flex items-center gap-1.5 text-xs font-semibold text-vx-primary hover:text-vx-accent">
              Compare all plans <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {plans.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-vx-border bg-ink-850 p-8 text-center text-sm text-vx-mutedfg">
              Plans for this sector are being prepared. Please check back shortly.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {plans.map((p) => {
                const recommended = /recommended/i.test(p.tagline);
                return (
                  <div key={p.id} className={`relative flex flex-col rounded-2xl border bg-ink-850 p-6 ${recommended ? "border-vx-primary/55 shadow-[0_0_50px_-22px_rgba(59,140,255,0.7)]" : "border-vx-border"}`}>
                    {recommended && (
                      <span className="absolute -top-3 left-5 rounded-full bg-gradient-to-r from-vx-primary to-vx-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                        Recommended
                      </span>
                    )}
                    <h3 className="text-base font-bold text-white">{p.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-vx-mutedfg">{p.tagline}</p>
                    <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 text-center">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">Daily return</p>
                      <p className="mt-1 font-mono text-3xl font-bold text-white">
                        {p.daily_min === p.daily_max ? `${p.daily_min}%` : `${p.daily_min}–${p.daily_max}%`}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-vx-mutedfg">{planAmountLabel(p)}</p>
                    </div>
                    <ul className="mt-4 space-y-2 text-xs text-slate-300">
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> {p.duration}-day cycle · {payoutFrequencyLabel(p.payout_frequency)}</li>
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> Capital returned at cycle end</li>
                      {p.unlock_level > 0 && <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> Unlocks loyalty level {p.unlock_level}</li>}
                    </ul>
                    <Link
                      href={user ? `/app/plans?plan=${p.id}` : "/register"}
                      className={`mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
                        recommended ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90" : "border border-vx-border text-white hover:border-vx-primary/50"
                      }`}
                    >
                      {user ? "Activate plan" : "Get started"} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FAQs + risks */}
      <section className="border-t border-white/[0.06] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{sector.name} FAQs</h2>
            <div className="mt-6 space-y-3">
              {sector.faqs.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-vx-border bg-ink-850 px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                    {f.q}
                    <span className="text-vx-primary transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-xs leading-relaxed text-vx-mutedfg">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <AlertTriangle className="h-5 w-5 text-neon-amber" /> Risk disclosure
            </h2>
            <ul className="mt-5 space-y-3 rounded-2xl border border-neon-amber/20 bg-neon-amber/[0.04] p-5 text-xs leading-relaxed text-slate-300">
              {sector.risks.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-neon-amber" /> {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SiteExtras showFaq={false} />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
