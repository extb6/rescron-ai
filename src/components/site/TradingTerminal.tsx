"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CandlestickChart, Globe2, LineChart, Zap } from "lucide-react";

const QUOTES = [
  { pair: "EUR/USD", price: "1.0847", change: "+0.12%", up: true },
  { pair: "GBP/USD", price: "1.2634", change: "+0.08%", up: true },
  { pair: "BTC/USDT", price: "67,432.50", change: "-0.23%", up: false },
  { pair: "ETH/USDT", price: "3,521.80", change: "+1.45%", up: true },
  { pair: "Gold", price: "2,341.20", change: "+0.32%", up: true },
  { pair: "USD/JPY", price: "154.32", change: "-0.15%", up: false },
];

const TIMEFRAMES: Record<string, string> = {
  "1H": "M 0 190 C 70 170, 100 150, 150 158 C 210 168, 250 120, 310 128 C 370 136, 400 100, 460 92 C 520 84, 560 110, 620 70 C 680 34, 730 46, 800 22",
  "4H": "M 0 170 C 60 150, 110 185, 160 140 C 220 86, 270 120, 330 105 C 390 90, 430 135, 490 100 C 550 65, 600 80, 660 48 C 710 22, 760 40, 800 18",
  "1D": "M 0 200 C 80 185, 120 140, 190 150 C 250 158, 290 90, 350 100 C 410 110, 450 60, 520 70 C 590 80, 640 30, 700 36 C 750 40, 780 18, 800 12",
  "1W": "M 0 210 C 90 195, 140 170, 210 160 C 280 150, 320 115, 390 118 C 460 121, 500 78, 570 70 C 640 62, 700 34, 800 16",
  "1M": "M 0 220 C 100 205, 160 180, 240 168 C 320 156, 380 128, 450 112 C 520 96, 600 66, 680 48 C 730 36, 770 20, 800 10",
};

const FEATURES = [
  { icon: LineChart, title: "Advanced Charts", body: "Professional-grade charting with 100+ indicators" },
  { icon: Zap, title: "Instant Execution", body: "Lightning-fast order execution under 10ms" },
  { icon: Globe2, title: "Global Markets", body: "Access forex, crypto, and commodity markets 24/7" },
  { icon: CandlestickChart, title: "Up to 100x Leverage", body: "Maximize your trading potential with high leverage" },
];

export function TradingTerminal() {
  const [tf, setTf] = useState("1H");
  const path = TIMEFRAMES[tf];

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-vx-border bg-[#0e0e18] shadow-[0_40px_120px_-40px_rgba(168,85,247,0.35)]">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="ml-2 text-xs font-medium text-slate-300">VornexChain Trading Terminal</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live
          </span>
        </div>

        <div className="grid grid-cols-2 gap-px border-b border-white/[0.06] bg-white/[0.04] sm:grid-cols-3 lg:grid-cols-6">
          {QUOTES.map((q) => (
            <div key={q.pair} className="bg-[#0e0e18] px-4 py-3">
              <p className="text-[10px] font-medium text-vx-mutedfg">{q.pair}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-white">{q.price}</p>
              <p className={`mt-0.5 font-mono text-[10px] ${q.up ? "text-emerald-400" : "text-rose-400"}`}>{q.change}</p>
            </div>
          ))}
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">BTC/USDT</p>
              <p className="mt-0.5 font-mono text-xl font-bold text-white sm:text-2xl">
                67,432.50 <span className="ml-1 text-xs font-semibold text-emerald-400">+2.34%</span>
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-vx-border bg-vx-bg p-1">
              {Object.keys(TIMEFRAMES).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTf(key)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    tf === key ? "bg-vx-primary/20 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-4 h-[190px] w-full sm:h-[240px]">
            <svg viewBox="0 0 800 240" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label="BTC/USDT price chart">
              <defs>
                <linearGradient id="vxChartArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="vxChartLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              {[0, 60, 120, 180].map((y) => (
                <line key={y} x1="0" x2="800" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" />
              ))}
              {[160, 320, 480, 640].map((x) => (
                <line key={x} x1={x} x2={x} y1="0" y2="240" stroke="rgba(255,255,255,0.04)" />
              ))}
              <path d={`${path} L 800 240 L 0 240 Z`} fill="url(#vxChartArea)" />
              <path d={path} fill="none" stroke="url(#vxChartLine)" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/app/trade"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Start Trading Futures <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/app/trade"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-vx-accent/40 px-5 text-sm font-semibold text-vx-accent transition hover:bg-vx-accent/10"
            >
              Trade Forex
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-vx-border bg-[#12121c] p-5 transition hover:border-vx-primary/40">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-vx-primary/15 text-vx-primary">
              <f.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{f.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
