import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { Reveal } from "@/components/site/Reveal";
import { getSessionUser } from "@/lib/auth";
import { FEATURES, FEATURE_NAV, FEATURE_BY_SLUG } from "@/lib/features";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Features — Ten markets, one account",
  description:
    "Explore every VornexChain feature: stocks, ETFs, bonds, commodities, crypto, forex, futures and margin trading — each with its own workflow and interactive simulator.",
  path: "/features",
  keywords: ["trading features", "stocks and ETFs", "bonds", "commodities", "crypto", "forex", "futures", "margin trading"],
});

const GROUP_COLORS: Record<string, string> = {
  Invest: "#5ba8ff",
  Income: "#a3e635",
  Trade: "#f472b6",
};

export default async function FeaturesPage() {
  const user = await getSessionUser().catch(() => null);

  return (
    <div className="min-h-screen bg-ink-950">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <main className="relative overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <section className="relative pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="container-x">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-[60px]">
                Ten markets.
                <br />
                <span className="text-gradient">One account.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-400 sm:text-[17px]">
                Each feature has its own page, workflow and interactive simulator. Compare them here, then dive into the
                one that matches your strategy.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn-primary h-12 px-6 text-[15px]">
                  Open free account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/markets" className="btn-secondary h-12 px-6 text-[15px]">
                  Browse live markets
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="relative border-t border-white/[0.06] py-16 sm:py-20">
          <div className="container-x space-y-16">
            {FEATURE_NAV.map((group) => (
              <div key={group.label}>
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full" style={{ background: GROUP_COLORS[group.label] }} />
                  <h2 className="text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">{group.label}</h2>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    {group.items.length} feature{group.items.length > 1 ? "s" : ""}
                  </span>
                  <span className="hidden h-px flex-1 bg-gradient-to-r from-white/10 to-transparent sm:block" />
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((feature, i) => (
                    <Reveal key={feature.slug} delay={i * 60}>
                      <Link
                        href={`/features/${feature.slug}`}
                        className="card card-hover group relative flex h-full flex-col overflow-hidden p-6"
                      >
                        <div
                          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-35"
                          style={{ background: feature.accent }}
                        />
                        <div className="relative flex items-start justify-between">
                          <span
                            className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                            style={{ borderColor: `${feature.accent}35`, background: `${feature.accent}14`, color: feature.accent }}
                          >
                            <feature.icon className="h-5 w-5" />
                          </span>
                          <span className="badge border-white/10 bg-white/[0.03] text-[10px] text-slate-400">{feature.badge}</span>
                        </div>
                        <h3 className="relative mt-5 text-lg font-semibold tracking-[-0.02em] text-white">{feature.name}</h3>
                        <p className="relative mt-2 flex-1 text-sm leading-relaxed text-slate-400">{feature.short}</p>

                        <div className="relative mt-5 grid grid-cols-3 gap-2">
                          {feature.stats.map((s) => (
                            <div key={s.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
                              <p className="num truncate font-mono text-xs font-semibold text-slate-100">{s.value}</p>
                              <p className="mt-0.5 truncate text-[9px] uppercase tracking-wider text-slate-500">{s.label}</p>
                            </div>
                          ))}
                        </div>

                        <span className="relative mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition-all group-hover:gap-2.5 group-hover:text-brand-bright">
                          Explore {feature.name} <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-white/[0.06] bg-ink-900/30 py-16 sm:py-20">
          <div className="container-x">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Side by side</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-white sm:text-[40px]">
                Compare the mechanics.
              </h2>
            </div>
            <div className="card mt-9 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    <th className="px-5 py-3.5 font-medium">Feature</th>
                    <th className="px-5 py-3.5 font-medium">Instruments</th>
                    <th className="px-5 py-3.5 font-medium">Max leverage</th>
                    <th className="px-5 py-3.5 font-medium">Best for</th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {FEATURES.map((f) => (
                    <tr key={f.slug} className="border-b border-white/[0.04] last:border-0">
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-2.5">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-lg"
                            style={{ background: `${f.accent}18`, color: f.accent }}
                          >
                            <f.icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="font-medium text-white">{f.name}</span>
                        </span>
                      </td>
                      <td className="num px-5 py-3.5 font-mono text-xs text-slate-300">{f.symbols.length}</td>
                      <td className="num px-5 py-3.5 font-mono text-xs text-slate-300">
                        {f.specs.find((s) => s.label.toLowerCase().includes("leverage"))?.value ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400">{f.short.split(".")[0]}.</td>
                      <td className="px-5 py-3.5 text-right">
                        <Link href={`/features/${f.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-bright hover:underline">
                          Open <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ["Same fee everywhere", "0.05% of notional per side on every market — no hidden spreads."],
                ["Isolated margin", "Every leveraged position locks its own collateral, capping worst-case loss."],
                ["One settlement wallet", "Close a trade and margin plus P&L is available immediately."],
              ].map(([title, body]) => (
                <div key={title} className="card p-5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/12 text-brand-bright">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <p className="mt-3.5 text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden py-20">
          <div className="container-x">
            <div className="relative overflow-hidden rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/15 via-ink-900 to-ink-900 px-6 py-12 text-center sm:px-12">
              <h2 className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
                Pick a market. We&apos;ll show you the rest.
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400">
                Create an account to trade any of these features, or keep reading the guides first — no account needed.
              </p>
              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register" className="btn-primary h-12 px-7">
                  Open free account <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href={`/features/${FEATURE_BY_SLUG.get("stocks-etfs")!.slug}`} className="btn-secondary h-12 px-7">
                  Start with Stocks &amp; ETFs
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
