"use client";

import { useEffect, useState } from "react";
import { COINS } from "@/lib/market";

type Tick = { symbol: string; price: number; change: number };

export function MarketTicker() {
  const [ticks, setTicks] = useState<Tick[]>(() =>
    COINS.map((c) => ({ symbol: c.symbol, price: c.price, change: c.change })),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTicks((prev) =>
        prev.map((t) => {
          const drift = (Math.random() - 0.49) * 0.0028;
          const price = Math.max(0.0001, t.price * (1 + drift));
          const change = Math.max(-9.9, Math.min(9.9, t.change + drift * 100));
          return { ...t, price, change };
        }),
      );
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const row = [...ticks, ...ticks];

  return (
    <div className="relative overflow-hidden border-y border-white/5 bg-black/40 py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-ink-950 to-transparent" />
      <div className="flex w-max animate-marquee items-center gap-8 px-4">
        {row.map((t, i) => (
          <div key={`${t.symbol}-${i}`} className="flex items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-white">{t.symbol}</span>
            <span className="text-slate-400">
              ${t.price.toLocaleString("en-US", { maximumFractionDigits: t.price < 1 ? 4 : 2, minimumFractionDigits: 2 })}
            </span>
            <span className={t.change >= 0 ? "text-neon-lime" : "text-neon-red"}>
              {t.change >= 0 ? "▲" : "▼"} {Math.abs(t.change).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
