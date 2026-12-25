"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Clock, PauseCircle } from "lucide-react";
import { money } from "@/lib/format";
const TYPE_NAMES: Record<string, string> = {
  forex: "Forex Trading",
  margin: "Margin Trading",
  futures: "Futures Trading",
};

export type { LiveTrade } from "@/lib/portfolio-view";
import type { LiveTrade } from "@/lib/portfolio-view";

function remainingLabel(ms: number) {
  if (ms <= 0) return "Settling…";
  const totalSec = Math.floor(ms / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export function LiveTradeCard({ trade, compact = false }: { trade: LiveTrade; compact?: boolean }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const opened = new Date(trade.opened_at).getTime();
  const ends = new Date(trade.ends_at).getTime();
  const paused = trade.status === "suspended";
  const settled = trade.status === "completed" || trade.status === "ended";
  const ref = paused && trade.paused_at ? new Date(trade.paused_at).getTime() : now;
  const total = Math.max(1, ends - opened);
  const progress = settled ? 1 : paused ? trade.progress : Math.max(0, Math.min(1, (ref - opened) / total));
  const remaining = paused ? Math.max(0, ends - (trade.paused_at ? new Date(trade.paused_at).getTime() : now)) : Math.max(0, ends - now);
  const baseProfit = trade.progress > 0.001 ? trade.liveProfit / trade.progress : 0;
  const liveProfit = settled || paused ? trade.liveProfit : baseProfit * progress;
  const livePayout = settled || paused ? trade.livePayout : trade.amount + liveProfit - (trade.amount * trade.fee_pct) / 100;

  return (
    <div className={`rounded-xl border border-white/10 bg-black/30 ${compact ? "p-3.5" : "p-4"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              trade.side === "short"
                ? "border-neon-red/30 bg-neon-red/10 text-neon-red"
                : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
            }`}
          >
            {trade.side === "short" ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {trade.symbol} <span className={`ml-1 text-[10px] font-bold uppercase ${trade.side === "short" ? "text-neon-red" : "text-neon-lime"}`}>{trade.side}</span>
            </p>
            <p className="truncate font-mono text-[11px] text-slate-500">
              {TYPE_NAMES[trade.trade_type] ?? trade.trade_type} · Stake {money(trade.amount)}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className={`font-mono text-sm font-semibold ${settled ? "text-neon-lime" : "text-neon-lime"}`}>+{money(liveProfit)}</p>
          <p className="font-mono text-[10px] text-slate-500">payout {money(Math.max(0, livePayout))}</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
            paused ? "bg-neon-amber/70" : settled ? "bg-neon-lime/60" : "bg-gradient-to-r from-brand to-neon-violet"
          }`}
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3 w-3" />
          {settled ? `Settled · ${trade.status === "ended" ? "ended by desk" : "completed"}` : paused ? "Paused by risk desk" : remainingLabel(remaining)}
        </span>
        <span className="font-mono">{Math.round(progress * 100)}% · fee {trade.fee_pct}%</span>
      </div>
      {paused && (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-neon-amber/25 bg-neon-amber/10 px-2.5 py-2 text-[11px] text-neon-amber">
          <PauseCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          This trade is suspended. Profit accrual is paused until the desk reactivates it.{trade.admin_note ? ` Note: ${trade.admin_note}` : ""}
        </p>
      )}
      {settled && trade.admin_note && (
        <p className="mt-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[11px] text-slate-400">Desk note: {trade.admin_note}</p>
      )}
    </div>
  );
}
