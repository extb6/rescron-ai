import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { MarketBoard } from "@/components/markets/MarketBoard";
import { getSessionUser } from "@/lib/auth";
import { getActiveQuotes } from "@/lib/quotes";

export const metadata = pageMetadata({
  title: "Live Markets",
  description: "Follow live quotes for stocks, ETFs, bonds, commodities, forex and crypto markets on VornexChain.",
  path: "/markets",
  keywords: ["live markets", "stock quotes", "forex rates", "crypto prices", "commodities"],
});
export const dynamic = "force-dynamic";

export default async function MarketsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, user] = await Promise.all([searchParams, getSessionUser().catch(() => null)]);
  const quotes = await getActiveQuotes();

  return (
    <div className="min-h-screen bg-ink-950">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <main className="relative overflow-hidden">
        <div className="hero-glow" aria-hidden="true" />
        <section className="relative border-b border-white/[0.06] pb-12 pt-14 sm:pt-16">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">Market board</p>
                <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-[52px] sm:leading-[1.02]">
                  Every market, <span className="text-gradient">one screen.</span>
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400">
                  Filter stocks, ETFs, bonds, commodities, crypto, forex and futures. Open any instrument for its chart,
                  contract details and trading workflow.
                </p>
              </div>
              <Link href={user ? "/app/trade" : "/register"} className="btn-primary h-11 shrink-0 px-5">
                {user ? "Open trading terminal" : "Start trading"} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="container-x relative py-10 sm:py-12">
          <MarketBoard initial={quotes} initialCategory={category ?? "All"} />
        </section>
      </main>

      <SiteExtras />
      <Footer />
    </div>
  );
}
