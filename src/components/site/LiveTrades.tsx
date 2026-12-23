"use client";

import { useEffect, useState } from "react";
import { makeTrades, type TradeRow } from "@/lib/market";
import { money } from "@/lib/format";

export function LiveTrades() {
  const [rows, setRows] = useState<TradeRow[]>(() => makeTrades(8, 11));

  useEffect(() => {
    const id = setInterval(() => {
      setRows((prev) => {
        const fresh = makeTrades(1, Math.floor(Math.random() * 100000) + 3)[0];
        fresh.time = "just now";
        const aged = prev.slice(0, -1).map((r) => ({ ...r }));
        return [fresh, ...aged];
      });
    }, 4200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-lime opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-neon-lime" />
          </span>
          <p className="text-sm font-semibold text-white">Live trade feed</p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Real-time execution</span>
      </div>

      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              <th className="px-5 py-3 font-medium">Pair</th>
              <th className="px-5 py-3 font-medium">Side</th>
              <th className="px-5 py-3 font-medium">Bot</th>
              <th className="px-5 py-3 text-right font-medium">Size</th>
              <th className="px-5 py-3 text-right font-medium">PNL</th>
              <th className="px-5 py-3 text-right font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                <td className="px-5 py-3 font-mono font-semibold text-white">{r.pair}</td>
                <td className="px-5 py-3">
                  <span
                    className={`badge ${
                      r.side === "BUY"
                        ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                        : "border-neon-pink/30 bg-neon-pink/10 text-neon-pink"
                    }`}
                  >
                    {r.side}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-300">{r.bot}</td>
                <td className="px-5 py-3 text-right font-mono text-slate-300">{money(r.amount, { compact: true })}</td>
                <td className={`px-5 py-3 text-right font-mono font-semibold ${r.pnl >= 0 ? "text-neon-lime" : "text-neon-red"}`}>
                  {r.pnl >= 0 ? "+" : ""}
                  {money(r.pnl)}
                </td>
                <td className="px-5 py-3 text-right font-mono text-xs text-slate-500">{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
