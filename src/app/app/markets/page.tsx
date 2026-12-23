import Link from "next/link";
import { ArrowUpRight, CandlestickChart } from "lucide-react";
import { MarketBoard } from "@/components/markets/MarketBoard";
import { getActiveQuotes } from "@/lib/quotes";

export const metadata = { title: "Markets" };
export const dynamic = "force-dynamic";

export default async function AppMarketsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, quotes] = await Promise.all([searchParams, getActiveQuotes()]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">Market board</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">All markets</h1>
          <p className="mt-1 text-sm text-slate-400">
            Live simulated quotes across stocks, ETFs, bonds, commodities, crypto, forex and futures.
          </p>
        </div>
        <Link href="/app/trade" className="btn-primary shrink-0 px-4 py-2.5 text-xs">
          <CandlestickChart className="h-3.5 w-3.5" /> Trading terminal <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <MarketBoard initial={quotes} initialCategory={category ?? "All"} tradeMode />
    </div>
  );
}
