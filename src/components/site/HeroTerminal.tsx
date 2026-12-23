"use client";

import { useEffect, useState } from "react";
import { Activity, Cpu, Sparkles, TrendingUp } from "lucide-react";

const SIGNALS = [
  { pair: "BTC/USDT", action: "LONG", conf: 94, pnl: "+3.42%" },
  { pair: "SOL/USDT", action: "LONG", conf: 88, pnl: "+5.18%" },
  { pair: "ETH/USDT", action: "SHORT", conf: 91, pnl: "+2.76%" },
  { pair: "ARB/USDT", action: "LONG", conf: 82, pnl: "+4.05%" },
  { pair: "LINK/USDT", action: "LONG", conf: 90, pnl: "+3.87%" },
];

export function HeroTerminal() {
  const [idx, setIdx] = useState(0);
  const [profit, setProfit] = useState(2847.19);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % SIGNALS.length);
      setProfit((p) => p + Math.random() * 38 + 4);
      setPulse(true);
      setTimeout(() => setPulse(false), 500);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  const s = SIGNALS[idx];

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-neon-violet/30 blur-[90px]" />
      <div className="absolute -bottom-12 -right-10 h-56 w-56 rounded-full bg-neon-cyan/25 blur-[90px]" />

      <div className="glass relative overflow-hidden rounded-3xl p-5 shadow-[0_0_80px_-20px_rgba(168,85,247,0.55)]">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-neon-violet/15 to-transparent" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon-violet/20 text-neon-violet">
              <Cpu className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Rescron Engine</p>
              <p className="font-mono text-[10px] text-neon-lime">● LIVE · 3 bots online</p>
            </div>
          </div>
          <span className="badge border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan">
            <Sparkles className="h-3 w-3" /> AI v4.2
          </span>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-neon-lime" /> Portfolio PNL
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">
              ${profit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="mt-1 font-mono text-[11px] text-neon-lime">+5.12% today</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-400">
              <Activity className="h-3.5 w-3.5 text-neon-cyan" /> Win rate
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">87.4%</p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">1,284 trades / 30d</p>
          </div>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-black/50">
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-2.5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">Live AI signal</p>
            <span className={`h-2 w-2 rounded-full ${pulse ? "bg-neon-lime shadow-neon-lime" : "bg-neon-cyan/70"} transition-all`} />
          </div>
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-lg font-bold text-white">{s.pair}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {s.action === "LONG" ? "Bullish momentum detected" : "Bearish divergence detected"}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`badge ${
                    s.action === "LONG"
                      ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                      : "border-neon-pink/30 bg-neon-pink/10 text-neon-pink"
                  }`}
                >
                  {s.action}
                </span>
                <p className="mt-1 font-mono text-sm font-semibold text-neon-lime">{s.pnl}</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>Model confidence</span>
                <span className="text-neon-cyan">{s.conf}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-neon-violet via-neon-cyan to-neon-lime transition-all duration-700"
                  style={{ width: `${s.conf}%` }}
                />
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-neon-cyan/10 to-transparent animate-scan" />
        </div>

        <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            ["Avg. daily", "5.1%"],
            ["Capital", "Insured"],
            ["Payouts", "Instant"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/5 bg-white/[0.02] px-2 py-2.5">
              <p className="font-mono text-xs font-semibold text-white">{value}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
