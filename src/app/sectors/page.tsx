import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getSectorSettings } from "@/lib/plans";
import { TRADE_SECTORS } from "@/lib/sectors";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Trade Sectors",
  description: "Explore every trade sector on the platform — what each sector does, how it earns and the loyalty level required.",
  path: "/sectors",
  keywords: ["trade sectors", "stocks and ETFs", "crypto assets", "fixed income", "real estate", "commodities"],
});

export default async function SectorsIndexPage() {
  const [user, config, sectors, rows] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getSectorSettings().catch(() => []),
  ]);
  const settingBySlug = new Map(rows.map((r) => [r.slug, r]));

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-16 sm:px-6 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full bg-vx-primary/20 blur-[110px]" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-vx-primary/25 bg-vx-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vx-primary">
            <ShieldCheck className="h-3 w-3" /> Trade sectors
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl">
            One platform.{" "}
            <span className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">Nine trade sectors.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
            Every sector has its own strategy, risk profile and plan tiers. Open a sector to see how it works, what it
            earns and which loyalty level unlocks its plans.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TRADE_SECTORS.map((s) => {
            const row = settingBySlug.get(s.slug);
            const minLevel = row?.min_level ?? s.minLevel;
            const Icon = s.icon;
            return (
              <Link
                key={s.slug}
                href={`/sectors/${s.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-vx-border bg-ink-850 p-6 transition hover:-translate-y-0.5 hover:border-vx-primary/45"
              >
                <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl transition group-hover:opacity-35" style={{ background: s.accent }} />
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10" style={{ background: `${s.accent}1f`, color: s.accent }}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-slate-400">
                    {s.badge}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-white">{row?.name || s.name}</h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-vx-mutedfg">{row?.tagline || s.short}</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${minLevel > 0 ? "text-neon-amber" : "text-emerald-400"}`}>
                    {minLevel > 0 ? <><Lock className="h-3 w-3" /> Requires level {minLevel}</> : "Open to all levels"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-vx-primary">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <SiteExtras />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
