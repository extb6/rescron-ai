import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowRight, Check, Layers, Lock, Sparkles, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getPlans, getSectorSettings, planAmountLabel, payoutFrequencyLabel, featureName, type Plan } from "@/lib/plans";
import { getSector } from "@/lib/sectors";
import { INITIAL_FEATURE_SLUGS } from "@/lib/features";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Explore Plans",
  description: "Explore every auto trading plan across all trade sectors and choose the allocation that fits your goals.",
  path: "/plans",
  keywords: ["auto trading plans", "managed investment plans", "trading plans", "daily returns"],
});

export default async function ExplorePlansPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const { plan: focusParam } = await searchParams;
  const focusPlan = Number(focusParam) || 0;
  const [user, config, sectors, plans, sectorRows] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getPlans().catch(() => [] as Plan[]),
    getSectorSettings().catch(() => []),
  ]);

  const levelBySlug = new Map(sectorRows.map((r) => [r.slug, r.min_level]));
  const grouped = new Map<string, Plan[]>();
  for (const p of plans) {
    const list = grouped.get(p.feature_slug);
    if (list) list.push(p);
    else grouped.set(p.feature_slug, [p]);
  }
  // Original sectors first, then the newer sectors — every plan stays on this page.
  const groups = Array.from(grouped.entries()).sort(([a], [b]) => {
    const ia = INITIAL_FEATURE_SLUGS.has(a) ? 0 : 1;
    const ib = INITIAL_FEATURE_SLUGS.has(b) ? 0 : 1;
    if (ia !== ib) return ia - ib;
    return a.localeCompare(b);
  });

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-16 sm:px-6 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full bg-vx-primary/20 blur-[110px]" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-vx-primary/25 bg-vx-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vx-primary">
            <Layers className="h-3 w-3" /> Auto trading plans
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Explore and choose from{" "}
            <span className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">Our auto trading plans</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
            Managed allocations across every trade sector. Every plan shows its daily return band, cycle length, payout
            schedule and required loyalty level before you commit.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={user ? "/app/plans" : "/register"}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {user ? "Open plan dashboard" : "Create free account"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/trade-sectors"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-vx-border px-6 text-sm font-semibold text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
            >
              Browse trade sectors
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6 sm:py-16">
        {groups.length === 0 && (
          <p className="rounded-2xl border border-vx-border bg-ink-850 p-10 text-center text-sm text-vx-mutedfg">
            Plans are being configured. Please check back shortly.
          </p>
        )}
        {groups.map(([slug, list]) => {
          const sector = getSector(slug);
          const minLevel = levelBySlug.get(slug) ?? 0;
          const Icon = sector?.icon ?? Layers;
          return (
            <section key={slug} id={slug}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10" style={{ background: `${sector?.accent ?? "#3b8cff"}1f`, color: sector?.accent ?? "#5ba8ff" }}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-white">{featureName(slug)}</h2>
                    <p className="mt-0.5 text-xs text-vx-mutedfg">{sector?.short || "Managed allocations with scheduled payouts."}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {minLevel > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-neon-amber/25 bg-neon-amber/10 px-3 py-1 text-[11px] font-semibold text-neon-amber">
                      <Lock className="h-3 w-3" /> Requires loyalty level {minLevel}
                    </span>
                  )}
                  <Link href={`/sectors/${slug}`} className="inline-flex h-8 items-center gap-1 text-xs font-semibold text-vx-primary hover:text-vx-accent">
                    Sector details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => {
                  const recommended = /recommended/i.test(p.tagline);
                  const focused = focusPlan === p.id;
                  return (
                    <div
                      key={p.id}
                      id={`plan-${p.id}`}
                      className={`relative flex scroll-mt-28 flex-col rounded-2xl border bg-ink-850 p-6 transition ${
                        focused
                          ? "border-vx-primary shadow-[0_0_0_2px_rgba(59,140,255,0.45),0_0_60px_-18px_rgba(59,140,255,0.8)]"
                          : recommended
                            ? "border-vx-primary/55 shadow-[0_0_50px_-22px_rgba(59,140,255,0.7)]"
                            : "border-vx-border"
                      }`}
                    >
                      {focused && (
                        <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full border border-vx-primary/60 bg-ink-950 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-vx-primary">
                          Selected plan
                        </span>
                      )}
                      {recommended && (
                        <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-vx-primary to-vx-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                          <Sparkles className="h-3 w-3" /> Recommended
                        </span>
                      )}
                      <h3 className="text-base font-bold text-white">{p.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-vx-mutedfg">{p.tagline || p.description}</p>
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 text-center">
                        <p className="text-[10px] uppercase tracking-widest text-slate-500">Daily return</p>
                        <p className="mt-1 font-mono text-3xl font-bold text-white">
                          {p.daily_min === p.daily_max ? `${p.daily_min}%` : `${p.daily_min}–${p.daily_max}%`}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-vx-mutedfg">{planAmountLabel(p)}</p>
                      </div>
                      <ul className="mt-4 space-y-2 text-xs text-slate-300">
                        <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> {p.duration}-day cycle</li>
                        <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> {payoutFrequencyLabel(p.payout_frequency)}</li>
                        <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> Capital returned at cycle end</li>
                        {p.unlock_level > 0 && (
                          <li className="flex items-center gap-2"><TrendingUp className="h-3.5 w-3.5 text-vx-accent" /> Unlocks loyalty level {p.unlock_level}</li>
                        )}
                      </ul>
                      <Link
                        href={user ? `/app/plans?plan=${p.id}` : "/register"}
                        className={`mt-auto pt-5`}
                      >
                        <span className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
                          recommended
                            ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90"
                            : "border border-vx-border bg-white/[0.03] text-white hover:border-vx-primary/50"
                        }`}>
                          {user ? "Activate plan" : "Get started"} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <SiteExtras showFaq={false} />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
