"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Cpu, Sparkles, TrendingUp } from "lucide-react";

const SIGNALS = [
  { asset: "BTC/USD", name: "Bitcoin", action: "LONG", conf: 94, move: "+3.42%", color: "#a855f7" },
  { asset: "NVDA", name: "NVIDIA", action: "LONG", conf: 91, move: "+2.18%", color: "#8bc53f" },
  { asset: "EUR/USD", name: "Euro / Dollar", action: "SHORT", conf: 87, move: "+0.64%", color: "#2dd4a7" },
  { asset: "XAU/USD", name: "Gold Spot", action: "LONG", conf: 90, move: "+1.35%", color: "#f5c451" },
  { asset: "ES=F", name: "E-mini S&P", action: "LONG", conf: 88, move: "+0.82%", color: "#5ba8ff" },
];

const CHART = [32, 36, 33, 40, 38, 46, 43, 52, 49, 58, 54, 63, 60, 70, 66, 74, 71, 80, 78, 86, 83, 92];

export function HeroTerminal() {
  const [idx, setIdx] = useState(0);
  const [equity, setEquity] = useState(128450.2);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % SIGNALS.length);
      setEquity((e) => e + Math.random() * 46 + 6);
      setPulse(true);
      setTimeout(() => setPulse(false), 600);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const s = SIGNALS[idx];
  const path = CHART.map((v, i) => `${i === 0 ? "M" : "L"}${(i / (CHART.length - 1)) * 300},${100 - v}`).join(" ");

  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="pointer-events-none absolute -left-16 -top-12 h-56 w-56 rounded-full bg-brand/25 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-14 -right-8 h-56 w-56 rounded-full bg-neon-violet/20 blur-[90px]" />

      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/80 p-5 shadow-panel backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand/10 to-transparent" />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-bright">
              <Cpu className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-white">Vornex Engine</p>
              <p className="flex items-center gap-1.5 font-mono text-[10px] text-up">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-up" /> LIVE · 3 SpotGride Bots
              </p>
            </div>
          </div>
          <span className="badge border-brand/25 bg-brand/10 text-brand-bright">
            <Sparkles className="h-3 w-3" /> AI v4.2
          </span>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-3">
          <div className="col-span-2 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500">
                  <TrendingUp className="h-3.5 w-3.5 text-up" /> Portfolio value
                </p>
                <p className={`num mt-1 font-mono text-3xl font-semibold tracking-tight text-white transition-all ${pulse ? "text-up" : ""}`}>
                  ${equity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <span className="rounded-lg border border-up/25 bg-up/10 px-2 py-1 font-mono text-[11px] font-semibold text-up">
                +0.84% today
              </span>
            </div>
            <svg viewBox="0 0 300 100" className="mt-3 h-[86px] w-full" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b8cff" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#3b8cff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${path} L300,100 L0,100 Z`} fill="url(#hero-area)" />
              <path d={path} fill="none" stroke="#5ba8ff" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              <circle cx="300" cy={100 - CHART[CHART.length - 1]} r="3.5" fill="#5be7ff" />
            </svg>
          </div>
        </div>

        <div className="relative mt-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Live AI signal</p>
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-brand" /> scanning
            </span>
          </div>
          <div key={idx} className="tick-in mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[10px] font-bold"
                style={{ background: `${s.color}22`, color: s.color }}
              >
                {s.asset.slice(0, 3).replace("/", "")}
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{s.asset}</p>
                <p className="text-[11px] text-slate-500">{s.name}</p>
              </div>
            </div>
            <div className="text-right">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  s.action === "LONG" ? "bg-up/15 text-up" : "bg-down/15 text-down"
                }`}
              >
                {s.action === "LONG" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                {s.action}
              </span>
              <p className={`num mt-1 font-mono text-xs font-semibold ${s.action === "LONG" ? "text-up" : "text-down"}`}>{s.move}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span>Model confidence</span>
              <span className="num font-mono text-brand-bright">{s.conf}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${s.conf}%`, background: "linear-gradient(90deg,#3b8cff,#5be7ff)" }}
              />
            </div>
          </div>
        </div>

        <div className="relative mt-3 grid grid-cols-3 gap-3">
          {[
            ["Win rate", "87.4%"],
            ["Avg. daily", "2.6%"],
            ["Markets", "30+"],
          ].map(([l, v]) => (
            <div key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-3 text-center">
              <p className="num font-mono text-lg font-semibold text-white">{v}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-500">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="floaty absolute -left-4 top-1/3 hidden rounded-2xl border border-white/10 bg-ink-900/90 px-3.5 py-2.5 shadow-panel backdrop-blur-xl xl:block">
        <p className="text-[10px] uppercase tracking-wider text-slate-500">Open positions</p>
        <p className="num font-mono text-sm font-semibold text-white">4 markets · $3.2k margin</p>
      </div>
    </div>
  );
}
