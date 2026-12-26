import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import {
  ArrowRight,
  Bitcoin,
  Building2,
  Gamepad2,
  Landmark,
  LineChart,
  Palette,
  PiggyBank,
  Rocket,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Trade Sectors",
  description: "Browse every VornexChain trade sector — stocks & ETFs, crypto assets, real estate, fixed income, commodities, business & startups, arts & collectibles, gaming & esports and cash & savings.",
  path: "/trade-sectors",
  keywords: ["trade sectors", "sector investing", "stocks and ETFs", "real estate investing", "commodities"],
});

type Sector = { slug: string; name: string; blurb: string; icon: LucideIcon; tags: string[]; accent: string };

const SECTORS: Sector[] = [
  {
    slug: "stocks-etfs",
    name: "Stocks & ETFs",
    blurb: "Own fractions of the world's leading companies and diversified baskets with deep liquidity and tight spreads.",
    icon: LineChart,
    tags: ["US & global equities", "Index ETFs", "Fractional shares"],
    accent: "from-sky-500/25 text-sky-400",
  },
  {
    slug: "crypto-assets",
    name: "Crypto Assets",
    blurb: "Trade major digital assets and futures around the clock on a high-throughput matching engine.",
    icon: Bitcoin,
    tags: ["BTC & ETH", "Perpetuals", "24/7 markets"],
    accent: "from-amber-500/25 text-amber-400",
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    blurb: "Access property-backed opportunities without the overhead of ownership, maintenance or long settlement cycles.",
    icon: Building2,
    tags: ["Commercial", "Residential", "REIT exposure"],
    accent: "from-emerald-500/25 text-emerald-400",
  },
  {
    slug: "fixed-income",
    name: "Fixed Income",
    blurb: "Balance your portfolio with sovereign and corporate bonds designed for predictable, steady yield.",
    icon: Landmark,
    tags: ["Government bonds", "Corporate credit", "Yield strategies"],
    accent: "from-violet-500/25 text-violet-400",
  },
  {
    slug: "commodities",
    name: "Commodities",
    blurb: "Hedge inflation and trade the physical economy through metals, energy and agricultural contracts.",
    icon: Wheat,
    tags: ["Gold & silver", "Energy", "Agriculture"],
    accent: "from-orange-500/25 text-orange-400",
  },
  {
    slug: "business-startups",
    name: "Business & Startups",
    blurb: "Back early-stage ventures with high growth potential and participate in the upside of private markets.",
    icon: Rocket,
    tags: ["Pre-IPO", "Growth rounds", "Venture pools"],
    accent: "from-rose-500/25 text-rose-400",
  },
  {
    slug: "art-collectibles",
    name: "Arts & Collectibles",
    blurb: "Diversify into alternative assets including fine art, rare items and collectibles via fractional ownership.",
    icon: Palette,
    tags: ["Fine art", "Rare collectibles", "Fractional"],
    accent: "from-pink-500/25 text-pink-400",
  },
  {
    slug: "gaming-esports",
    name: "Gaming & Esports",
    blurb: "Invest in the fastest-growing entertainment vertical, from studios and platforms to competitive teams.",
    icon: Gamepad2,
    tags: ["Studios", "Esports teams", "Digital items"],
    accent: "from-indigo-500/25 text-indigo-400",
  },
  {
    slug: "cash-savings",
    name: "Cash & Savings",
    blurb: "Keep capital liquid and ready to deploy while earning a competitive yield on idle balances.",
    icon: PiggyBank,
    tags: ["Instant liquidity", "Stable yield", "No lock-ups"],
    accent: "from-teal-500/25 text-teal-400",
  },
];

export default async function TradeSectorsPage() {
  const [user, config, navSectors] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
  ]);
  const primaryHref = user ? "/app/markets" : "/register";

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={navSectors} />

      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-20 sm:px-6 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-vx-primary/20 blur-[120px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-72 w-72 rounded-full bg-vx-accent/15 blur-[110px]" />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Trade{" "}
            <span className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">
              Sectors
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
            Nine market sectors, one unified account. Explore every corner of the VornexChain ecosystem — from liquid
            global equities and 24/7 crypto to private markets and alternative assets.
          </p>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SECTORS.map((s) => (
            <Link
              key={s.slug}
              id={s.slug}
              href={`/sectors/${s.slug}`}
              className="group scroll-mt-24 rounded-2xl border border-vx-border bg-ink-850 p-6 transition hover:-translate-y-0.5 hover:border-vx-primary/45"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${s.accent} to-transparent`}>
                <s.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-white">{s.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{s.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-vx-primary">
                Explore sector &amp; plans <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-white/[0.06] bg-gradient-to-r from-vx-primary/[0.12] via-ink-850 to-vx-accent/[0.12] px-4 py-14 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to trade every sector?</h2>
            <p className="mt-2 text-sm text-vx-mutedfg">
              Open an account in minutes or sign in to your existing VornexChain dashboard.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href={primaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {user ? "Open dashboard" : "Open Account"} <ArrowRight className="h-4 w-4" />
            </Link>
            {!user && (
              <Link
                href="/login"
                className="inline-flex h-11 items-center rounded-lg border border-vx-border px-5 text-sm font-semibold text-slate-200 transition hover:border-vx-primary/50"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <SiteExtras />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
