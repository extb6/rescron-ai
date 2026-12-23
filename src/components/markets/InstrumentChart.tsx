"use client";

import { useState } from "react";
import { PriceChart } from "@/components/PriceChart";
import { RANGE_KEYS, type HistoryPoint, type RangeKey } from "@/lib/market";

export function InstrumentChart({
  histories,
  positive,
  decimals,
  height = 340,
  kind = "price",
}: {
  histories: Record<RangeKey, HistoryPoint[]>;
  positive: boolean;
  decimals: number;
  height?: number;
  kind?: "currency" | "price";
}) {
  const [range, setRange] = useState<RangeKey>("1D");
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
          {RANGE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                range === key ? "bg-brand/20 text-white" : "text-slate-500 hover:text-slate-200"
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Simulated feed</span>
      </div>
      <PriceChart data={histories[range]} positive={positive} decimals={decimals} height={height} kind={kind} />
    </div>
  );
}
