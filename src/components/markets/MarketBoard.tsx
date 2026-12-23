"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CandlestickChart, Search, TrendingDown, TrendingUp } from "lucide-react";
import { CATEGORIES, CATEGORY_META, type Category } from "@/lib/instruments";
import type { Quote } from "@/lib/market";
import { Sparkline } from "@/components/Sparkline";
import { quotePrice } from "@/lib/market";

type SortKey = "movers" | "gainers" | "losers" | "az";

export function MarketBoard({
  initial,
  initialCategory = "All",
  hrefBase = "/markets",
  tradeMode = false,
}: {
  initial: Quote[];
  initialCategory?: string;
  hrefBase?: string;
  tradeMode?: boolean;
}) {
  const [quotes, setQuotes] = useState<Quote[]>(initial);
  const [category, setCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("movers");

  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const res = await fetch("/api/markets", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { quotes?: Quote[] };
        if (Array.isArray(data.quotes)) setQuotes(data.quotes);
      } catch {
        /* keep last snapshot */
      }
    }, 15_000);
    return () => clearInterval(id);
  }, []);

  const gainers = quotes.filter((q) => q.changePct >= 0).length;
  const losers = quotes.length - gainers;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = quotes.filter((q) => {
      const matchesCat = category === "All" || q.category === category;
      const matchesTerm =
        !term ||
        q.symbol.toLowerCase().includes(term) ||
        q.name.toLowerCase().includes(term) ||
        q.category.toLowerCase().includes(term);
      return matchesCat && matchesTerm;
    });
    if (sort === "movers") list = [...list].sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
    if (sort === "gainers") list = [...list].sort((a, b) => b.changePct - a.changePct);
    if (sort === "losers") list = [...list].sort((a, b) => a.changePct - b.changePct);
    if (sort === "az") list = [...list].sort((a, b) => a.symbol.localeCompare(b.symbol));
    return list;
  }, [quotes, category, query, sort]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Instruments", value: String(quotes.length), sub: "Across 7 asset classes", icon: Search, tone: "text-brand-bright" },
          { label: "Advancing", value: String(gainers), sub: "Positive on the day", icon: TrendingUp, tone: "text-up" },
          { label: "Declining", value: String(losers), sub: "Negative on the day", icon: TrendingDown, tone: "text-down" },
          { label: "Asset classes", value: "7", sub: "Stocks to futures", icon: ArrowUpRight, tone: "text-neon-cyan" },
        ].map((s) => (
          <div key={s.label} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{s.label}</p>
              <p className="num mt-1 font-mono text-2xl font-semibold text-white">{s.value}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{s.sub}</p>
            </div>
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] ${s.tone}`}>
              <s.icon className="h-4 w-4" />
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? "border-brand/50 bg-brand/15 text-white"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {cat}
              <span className="ml-1.5 font-mono text-[10px] text-slate-500">
                {cat === "All" ? quotes.length : quotes.filter((q) => q.category === cat).length}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symbol or name"
              className="input h-10 py-0 pl-9 text-xs"
              aria-label="Search instruments"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="input h-10 w-[130px] py-0 text-xs"
            aria-label="Sort instruments"
          >
            <option value="movers">Biggest moves</option>
            <option value="gainers">Top gainers</option>
            <option value="losers">Top losers</option>
            <option value="az">Symbol A–Z</option>
          </select>
          {tradeMode && (
            <Link href="/app/trade" className="btn-primary hidden h-10 shrink-0 px-3.5 py-0 text-xs sm:inline-flex">
              <CandlestickChart className="h-3.5 w-3.5" /> Terminal
            </Link>
          )}
        </div>
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="hidden grid-cols-[1.7fr_1fr_0.8fr_0.9fr_0.8fr] gap-4 border-b border-white/[0.06] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 md:grid">
          <span>Instrument</span>
          <span className="text-right">Last price</span>
          <span className="text-right">24h</span>
          <span className="text-right">Trend</span>
          <span className="text-right">Action</span>
        </div>

        {filtered.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-slate-500">No instruments match your filters.</p>
        ) : (
          filtered.map((q) => (
            <Link
              key={q.symbol}
              href={tradeMode ? `/app/trade/${q.slug}` : `${hrefBase}/${q.slug}`}
              className="group grid grid-cols-2 items-center gap-3 border-b border-white/[0.04] px-4 py-4 transition last:border-0 hover:bg-white/[0.03] md:grid-cols-[1.7fr_1fr_0.8fr_0.9fr_0.8fr] md:gap-4 md:px-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold"
                  style={{ backgroundColor: `${q.color}1F`, color: q.color }}
                >
                  {q.badge}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{q.symbol}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {q.name} · <span style={{ color: CATEGORY_META[q.category as Category]?.color }}>{q.category}</span>
                  </p>
                </div>
              </div>
              <p className="num text-right font-mono text-sm text-slate-100">{quotePrice(q.price, q)}</p>
              <p className={`num text-right font-mono text-xs font-semibold ${q.changePct >= 0 ? "text-up" : "text-down"}`}>
                {q.changePct >= 0 ? "+" : ""}
                {q.changePct.toFixed(2)}%
              </p>
              <div className="hidden justify-end md:flex">
                <Sparkline data={q.sparkline} positive={q.changePct >= 0} width={84} height={28} />
              </div>
              <span className="col-span-2 inline-flex items-center justify-end gap-1.5 text-[11px] font-semibold text-slate-400 transition group-hover:text-brand-bright md:col-span-1">
                {tradeMode ? "Trade" : "View"} <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))
        )}
      </div>

      <p className="mt-4 text-[11px] text-slate-600">
        Simulated market data, refreshed continuously. Prices are identical for every account.
      </p>
    </div>
  );
}
