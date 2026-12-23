"use client";

import { useEffect, useState } from "react";

export type TickerQuote = {
  symbol: string;
  price: number;
  changePct: number;
  decimals: number;
  category: string;
};

function formatPrice(q: TickerQuote): string {
  const raw = q.price.toLocaleString("en-US", {
    minimumFractionDigits: q.decimals,
    maximumFractionDigits: q.decimals,
  });
  return q.category === "Forex" ? raw : `$${raw}`;
}

export function MarketTicker({ initial }: { initial: TickerQuote[] }) {
  const [quotes, setQuotes] = useState<TickerQuote[]>(initial);

  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const res = await fetch("/api/markets", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { quotes?: TickerQuote[] };
        if (Array.isArray(data.quotes)) {
          setQuotes(data.quotes.map((q) => ({ symbol: q.symbol, price: q.price, changePct: q.changePct, decimals: q.decimals, category: q.category })));
        }
      } catch {
        /* keep last values */
      }
    }, 20_000);
    return () => clearInterval(id);
  }, []);

  const row = [...quotes, ...quotes];

  return (
    <div className="ticker-mask relative overflow-hidden border-y border-white/[0.06] bg-ink-900/40 py-3">
      <div className="flex w-max animate-marquee items-center gap-8 px-4">
        {row.map((q, i) => (
          <div key={`${q.symbol}-${i}`} className="flex items-center gap-2 font-mono text-[11px]">
            <span className="font-semibold text-white">{q.symbol}</span>
            <span className="num text-slate-400">{formatPrice(q)}</span>
            <span className={`num ${q.changePct >= 0 ? "text-up" : "text-down"}`}>
              {q.changePct >= 0 ? "▲" : "▼"} {Math.abs(q.changePct).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
