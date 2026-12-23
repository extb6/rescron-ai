"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, RotateCcw, ShieldAlert, TrendingUp } from "lucide-react";
import { getInstrument } from "@/lib/instruments";
import { priceAt } from "@/lib/market";

type Config = { symbol?: string; maxLeverage?: number; product?: "margin" | "futures" };

function fmt(value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
}

function usd(value: number): string {
  const sign = value < 0 ? "−" : "";
  return `${sign}$${fmt(Math.abs(value))}`;
}

function pct(value: number, digits = 2): string {
  return `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(digits)}%`;
}

/* ------------------------------------------------------------------ */
/* Shared shell                                                        */
/* ------------------------------------------------------------------ */

export function FeatureDemo({
  kind,
  config = {},
  accent = "#5ba8ff",
}: {
  kind: "trade" | "leverage" | "bond" | "basket" | "forex";
  config?: Config;
  accent?: string;
}) {
  const labels: Record<string, string> = {
    trade: "Live position simulator",
    leverage: config.product === "futures" ? "Futures margin simulator" : "Leverage & liquidation simulator",
    bond: "Bond ladder builder",
    basket: "ETF basket builder",
    forex: "Pip & margin calculator",
  };
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/80 shadow-panel backdrop-blur-xl">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
        style={{ background: accent }}
      />
      <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="pulse-dot h-2 w-2 rounded-full bg-up" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            {labels[kind]}
          </span>
        </div>
        <span className="badge border-white/10 bg-white/[0.03] text-[10px] text-slate-500">Interactive · demo data</span>
      </div>
      <div className="relative p-5 sm:p-6">
        {kind === "trade" && <TradeDemo config={config} accent={accent} />}
        {kind === "leverage" && <LeverageDemo config={config} accent={accent} />}
        {kind === "bond" && <BondDemo accent={accent} />}
        {kind === "basket" && <BasketDemo accent={accent} />}
        {kind === "forex" && <ForexDemo accent={accent} />}
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
  accent,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display: string;
  accent: string;
}) {
  const pctVal = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-400">{label}</span>
        <span className="num font-mono font-semibold text-white">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-lg"
        style={{
          background: `linear-gradient(90deg, ${accent} ${pctVal}%, rgba(148,177,226,0.16) ${pctVal}%)`,
          accentColor: accent,
        }}
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Trade demo                                                          */
/* ------------------------------------------------------------------ */

function TradeDemo({ config, accent }: { config: Config; accent: string }) {
  const symbol = config.symbol || "BTC/USD";
  const inst = getInstrument(symbol)!;
  const maxLev = config.maxLeverage ?? inst.maxLeverage;

  const [price, setPrice] = useState(inst.basePrice);
  const [series, setSeries] = useState<number[]>(() => {
    const now = Date.now();
    return Array.from({ length: 40 }, (_, i) => priceAt(inst, now - (40 - i) * 60_000));
  });
  const [side, setSide] = useState<"long" | "short" | null>(null);
  const [entry, setEntry] = useState(0);
  const [margin, setMargin] = useState(1000);
  const [lev, setLev] = useState(Math.min(2, maxLev));
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setPrice((prev) => {
        const drift = (Math.random() - 0.485) * inst.volatility * 2.2;
        const next = Math.max(prev * 0.9, prev * (1 + drift));
        setFlash(drift >= 0 ? "up" : "down");
        setTimeout(() => setFlash(null), 420);
        setSeries((s) => [...s.slice(-59), next]);
        return next;
      });
    }, 1300);
    return () => clearInterval(id);
  }, [inst.volatility]);

  const qty = side && entry > 0 ? (margin * lev) / entry : 0;
  const pnl = side ? (price - entry) * qty * (side === "long" ? 1 : -1) : 0;
  const pnlPct = side ? (pnl / margin) * 100 : 0;

  const chart = useMemo(() => {
    const w = 560;
    const h = 150;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const pts = series.map((v, i) => [8 + (i / (series.length - 1)) * (w - 16), 10 + (1 - (v - min) / span) * (h - 24)] as const);
    const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;
    return { line, area, w, h, last: pts[pts.length - 1] };
  }, [series]);

  const up = pnl >= 0;
  const changePct = ((price - inst.basePrice) / inst.basePrice) * 100;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{inst.exchange}</p>
            <p className="mt-1 text-lg font-semibold text-white">{inst.name}</p>
          </div>
          <div className="text-right">
            <p className={`num font-mono text-3xl font-semibold tracking-tight transition-colors ${flash === "up" ? "text-up" : flash === "down" ? "text-down" : "text-white"}`}>
              {inst.category === "Forex" ? fmt(price, inst.decimals) : `$${fmt(price, inst.decimals)}`}
            </p>
            <p className={`num mt-0.5 text-xs font-semibold ${changePct >= 0 ? "text-up" : "text-down"}`}>
              {pct(changePct)} vs session open
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-3">
          <svg viewBox={`0 0 ${chart.w} ${chart.h}`} className="h-[170px] w-full" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={`td-${inst.slug}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={chart.area} fill={`url(#td-${inst.slug})`} />
            <path d={chart.line} fill="none" stroke={accent} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <circle cx={chart.last[0]} cy={chart.last[1]} r="4" fill={accent} />
            <circle cx={chart.last[0]} cy={chart.last[1]} r="9" fill={accent} opacity="0.18" />
          </svg>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["24h high", inst.category === "Forex" ? fmt(inst.basePrice * 1.006, inst.decimals) : `$${fmt(inst.basePrice * 1.006, inst.decimals)}`],
            ["24h low", inst.category === "Forex" ? fmt(inst.basePrice * 0.994, inst.decimals) : `$${fmt(inst.basePrice * 0.994, inst.decimals)}`],
            ["Max leverage", `${maxLev}×`],
            ["Contract", inst.contract.split("·")[0].trim()],
          ].map(([l, v]) => (
            <div key={l} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{l}</p>
              <p className="num mt-1 font-mono text-xs font-semibold text-slate-200">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-ink-950/70 p-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => {
              setSide("long");
              setEntry(price);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              side === "long" ? "bg-up/20 text-up" : "text-slate-400 hover:text-white"
            }`}
          >
            <ArrowUpRight className="h-3.5 w-3.5" /> Long
          </button>
          <button
            type="button"
            onClick={() => {
              setSide("short");
              setEntry(price);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              side === "short" ? "bg-down/20 text-down" : "text-slate-400 hover:text-white"
            }`}
          >
            <ArrowDownRight className="h-3.5 w-3.5" /> Short
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <Slider label="Margin" value={margin} min={100} max={5000} step={100} onChange={setMargin} display={`$${fmt(margin, 0)}`} accent={accent} />
          <Slider label="Leverage" value={lev} min={1} max={maxLev} onChange={setLev} display={`${lev}×`} accent={accent} />
        </div>

        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Unrealised P&amp;L</span>
            <span className="font-mono">{side ? `${lev}× ${side}` : "No position"}</span>
          </div>
          <p className={`num mt-1 font-mono text-2xl font-semibold ${side ? (up ? "text-up" : "text-down") : "text-slate-500"}`}>
            {side ? `${up ? "+" : ""}${usd(pnl)}` : "$0.00"}
          </p>
          <p className={`num mt-0.5 text-[11px] font-semibold ${side ? (up ? "text-up" : "text-down") : "text-slate-600"}`}>
            {side ? `${pct(pnlPct)} on margin` : "Pick a direction to open a simulated position"}
          </p>
          {side && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                <p className="text-slate-500">Entry</p>
                <p className="num mt-0.5 font-mono text-slate-200">{fmt(entry, inst.decimals)}</p>
              </div>
              <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                <p className="text-slate-500">Notional</p>
                <p className="num mt-0.5 font-mono text-slate-200">${fmt(margin * lev, 0)}</p>
              </div>
            </div>
          )}
        </div>

        {side ? (
          <button
            type="button"
            onClick={() => {
              setSide(null);
              setEntry(0);
            }}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.06]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset position
          </button>
        ) : (
          <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
            Prices tick every second. Open a long or short to watch P&amp;L move with the market.
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Leverage demo                                                       */
/* ------------------------------------------------------------------ */

function LeverageDemo({ config, accent }: { config: Config; accent: string }) {
  const symbol = config.symbol || "ES=F";
  const inst = getInstrument(symbol)!;
  const maxLev = config.maxLeverage ?? inst.maxLeverage;
  const [margin, setMargin] = useState(1000);
  const [lev, setLev] = useState(Math.min(10, maxLev));
  const [side, setSide] = useState<"long" | "short">("long");
  const [move, setMove] = useState(2);

  const entry = inst.basePrice;
  const notional = margin * lev;
  const liq = side === "long" ? entry * (1 - 1 / lev) : entry * (1 + 1 / lev);
  const pnlPct = (move / 100) * lev * (side === "long" ? 1 : -1) * 100;
  const pnl = margin * (pnlPct / 100);
  const liquidated = pnlPct <= -100;
  const liqMove = (100 / lev) * (side === "long" ? -1 : 1);

  // Visual scale: map price range around entry to 0..100%.
  const span = entry * (1.6 / lev) * 2.2;
  const pos = (p: number) => Math.max(0, Math.min(100, 50 + ((p - entry) / span) * 100));
  const entryPos = 50;
  const liqPos = pos(liq);
  const priceNow = entry * (1 + move / 100);
  const nowPos = pos(priceNow);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => setSide("long")}
            className={`rounded-lg py-2 text-xs font-semibold transition ${side === "long" ? "bg-up/20 text-up" : "text-slate-400"}`}
          >
            Long {inst.symbol}
          </button>
          <button
            type="button"
            onClick={() => setSide("short")}
            className={`rounded-lg py-2 text-xs font-semibold transition ${side === "short" ? "bg-down/20 text-down" : "text-slate-400"}`}
          >
            Short {inst.symbol}
          </button>
        </div>

        <Slider label="Margin committed" value={margin} min={100} max={5000} step={100} onChange={setMargin} display={`$${fmt(margin, 0)}`} accent={accent} />
        <Slider label="Leverage" value={lev} min={1} max={maxLev} onChange={setLev} display={`${lev}×`} accent={accent} />
        <Slider
          label="Simulated market move"
          value={move}
          min={-15}
          max={15}
          step={0.5}
          onChange={setMove}
          display={`${move > 0 ? "+" : ""}${move}%`}
          accent={move >= 0 ? "#2dd4a7" : "#ff6b7a"}
        />

        <div className="flex flex-wrap gap-1.5">
          {[-10, -5, -2, 2, 5, 10].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMove(m)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                move === m ? "border-white/30 bg-white/10 text-white" : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
              }`}
            >
              {m > 0 ? "+" : ""}
              {m}%
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Notional exposure", `$${fmt(notional, 0)}`],
            ["Margin at risk", `$${fmt(margin, 0)}`],
            ["Liquidation price", inst.category === "Forex" ? fmt(liq, 4) : `$${fmt(liq, 2)}`],
            ["Liq. move", `${liqMove.toFixed(1)}%`],
          ].map(([l, v]) => (
            <div key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{l}</p>
              <p className="num mt-1 font-mono text-sm font-semibold text-white">{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Entry {inst.category === "Forex" ? fmt(entry, 4) : `$${fmt(entry, 2)}`}</span>
            <span>Now {inst.category === "Forex" ? fmt(priceNow, 4) : `$${fmt(priceNow, 2)}`}</span>
          </div>
          <div className="relative mt-4 h-2 rounded-full bg-white/[0.06]">
            <div
              className="absolute top-0 h-2 rounded-full"
              style={{
                left: `${Math.min(entryPos, liqPos)}%`,
                width: `${Math.abs(entryPos - liqPos)}%`,
                background: "linear-gradient(90deg, rgba(255,107,122,0.55), rgba(255,107,122,0.12))",
              }}
            />
            <span className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-slate-400" style={{ left: `${entryPos}%` }} />
            <span
              className="absolute top-1/2 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[8px] font-bold text-white transition-all duration-300"
              style={{ left: `${nowPos}%`, background: liquidated ? "#ff6b7a" : accent }}
            />
            <span className="absolute -bottom-5 -translate-x-1/2 font-mono text-[9px] text-neon-red" style={{ left: `${liqPos}%` }}>
              liq
            </span>
          </div>
          <p className="mt-7 text-[11px] leading-relaxed text-slate-500">
            The red zone is the distance between entry and liquidation. At {lev}×, a {Math.abs(liqMove).toFixed(1)}% move
            against you consumes the full margin.
          </p>
        </div>

        <div
          className={`mt-4 rounded-2xl border p-4 transition-colors ${
            liquidated
              ? "border-neon-red/40 bg-neon-red/10"
              : pnl >= 0
                ? "border-up/25 bg-up/[0.06]"
                : "border-down/25 bg-down/[0.06]"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {liquidated ? <ShieldAlert className="h-3.5 w-3.5 text-neon-red" /> : <TrendingUp className="h-3.5 w-3.5" />}
              {liquidated ? "Position liquidated" : "Position P&L"}
            </p>
            <span className="num font-mono text-[11px] text-slate-500">{pct(pnlPct)} on margin</span>
          </div>
          <p className={`num mt-1.5 font-mono text-3xl font-semibold ${liquidated || pnl < 0 ? "text-down" : "text-up"}`}>
            {liquidated ? `−$${fmt(margin, 0)}` : `${pnl >= 0 ? "+" : ""}${usd(pnl)}`}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {liquidated
              ? "Loss reached 100% of margin — the engine closes the position automatically."
              : `A ${move > 0 ? "+" : ""}${move}% move × ${lev}× leverage = ${pct(pnlPct)} on your margin.`}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bond ladder demo                                                    */
/* ------------------------------------------------------------------ */

const BONDS = [
  { symbol: "SHY", name: "1–3Y Treasury", y: 4.65, d: 1.8, color: "#c4d0e4" },
  { symbol: "IEF", name: "7–10Y Treasury", y: 4.18, d: 7.4, color: "#8fd16a" },
  { symbol: "TLT", name: "20+Y Treasury", y: 4.42, d: 16.8, color: "#a3e635" },
  { symbol: "LQD", name: "IG Corporate", y: 5.21, d: 8.2, color: "#7fb7ff" },
  { symbol: "HYG", name: "High Yield", y: 7.35, d: 3.6, color: "#f472b6" },
];

const PRESETS: Record<string, number[]> = {
  "Capital shield": [45, 25, 10, 15, 5],
  Balanced: [20, 25, 25, 20, 10],
  "Income max": [5, 10, 15, 30, 40],
};

function BondDemo({ accent }: { accent: string }) {
  const [weights, setWeights] = useState<number[]>(PRESETS.Balanced);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const norm = weights.map((w) => (w / total) * 100);
  const yieldPct = BONDS.reduce((s, b, i) => s + (norm[i] / 100) * b.y, 0);
  const duration = BONDS.reduce((s, b, i) => s + (norm[i] / 100) * b.d, 0);
  const income = (10000 * yieldPct) / 100;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setWeights(PRESETS[name])}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/25 hover:text-white"
            >
              {name}
            </button>
          ))}
        </div>

        <div className="space-y-3.5">
          {BONDS.map((b, i) => (
            <div key={b.symbol}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-300">
                  <span className="h-2 w-2 rounded-full" style={{ background: b.color }} />
                  {b.symbol}
                  <span className="hidden text-slate-500 sm:inline">· {b.name}</span>
                </span>
                <span className="num font-mono text-slate-400">
                  {norm[i].toFixed(0)}% · {b.y}% yield
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={weights[i]}
                onChange={(e) => {
                  const next = [...weights];
                  next[i] = Number(e.target.value);
                  setWeights(next);
                }}
                aria-label={`${b.symbol} allocation`}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
                style={{
                  background: `linear-gradient(90deg, ${b.color} ${weights[i]}%, rgba(148,177,226,0.14) ${weights[i]}%)`,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col">
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Blended yield", `${yieldPct.toFixed(2)}%`],
            ["Avg. duration", `${duration.toFixed(1)} yrs`],
            ["Income on $10k", `$${fmt(income, 0)}/yr`],
            ["Monthly income", `$${fmt(income / 12, 0)}`],
          ].map(([l, v], i) => (
            <div key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{l}</p>
              <p className={`num mt-1 font-mono text-xl font-semibold ${i === 0 ? "text-neon-lime" : "text-white"}`}>{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Ladder allocation</p>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/[0.05]">
            {BONDS.map((b, i) => (
              <div
                key={b.symbol}
                className="h-full transition-all duration-500"
                style={{ width: `${norm[i]}%`, background: b.color, opacity: 0.85 }}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-5 gap-1">
            {BONDS.map((b, i) => (
              <div key={b.symbol} className="text-center">
                <div
                  className="mx-auto w-full rounded-t-sm transition-all duration-500"
                  style={{ height: `${Math.max(6, norm[i] * 0.8)}px`, background: `${b.color}55` }}
                />
                <p className="mt-1.5 font-mono text-[9px] text-slate-500">{b.symbol}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-500">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
          Higher yield usually means more credit or duration risk. A longer duration amplifies price moves when rates shift.
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ETF basket demo                                                     */
/* ------------------------------------------------------------------ */

const ETFS = [
  { symbol: "SPY", name: "S&P 500", fee: 0.0945, holdings: 500, color: "#5ba8ff" },
  { symbol: "QQQ", name: "Nasdaq 100", fee: 0.2, holdings: 100, color: "#7c8cf8" },
  { symbol: "VTI", name: "Total US market", fee: 0.03, holdings: 3600, color: "#a3e635" },
  { symbol: "IWM", name: "Russell 2000", fee: 0.19, holdings: 2000, color: "#fbbf24" },
  { symbol: "GLD", name: "Gold", fee: 0.4, holdings: 1, color: "#f5c451" },
];

const ETf_PRESETS: Record<string, number[]> = {
  "Core index": [45, 20, 25, 5, 5],
  "Growth tilt": [25, 40, 15, 10, 10],
  "All-weather": [30, 15, 20, 5, 30],
};

function BasketDemo({ accent }: { accent: string }) {
  const [weights, setWeights] = useState<number[]>(ETf_PRESETS["Core index"]);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const norm = weights.map((w) => (w / total) * 100);
  const fee = ETFS.reduce((s, e, i) => s + (norm[i] / 100) * e.fee, 0);
  const holdings = Math.round(ETFS.reduce((s, e, i) => s + (norm[i] / 100) * e.holdings, 0));

  // Donut geometry
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {Object.keys(ETf_PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setWeights(ETf_PRESETS[name])}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/25 hover:text-white"
            >
              {name}
            </button>
          ))}
        </div>
        <div className="space-y-3.5">
          {ETFS.map((e, i) => (
            <div key={e.symbol}>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-300">
                  <span className="h-2 w-2 rounded-full" style={{ background: e.color }} />
                  {e.symbol}
                  <span className="hidden text-slate-500 sm:inline">· {e.name}</span>
                </span>
                <span className="num font-mono text-slate-400">{norm[i].toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={weights[i]}
                onChange={(ev) => {
                  const next = [...weights];
                  next[i] = Number(ev.target.value);
                  setWeights(next);
                }}
                aria-label={`${e.symbol} weight`}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full outline-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white"
                style={{ background: `linear-gradient(90deg, ${e.color} ${weights[i]}%, rgba(148,177,226,0.14) ${weights[i]}%)` }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative h-[168px] w-[168px]">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(148,177,226,0.1)" strokeWidth="16" />
            {ETFS.map((e, i) => {
              const len = (norm[i] / 100) * c;
              const dash = `${len} ${c - len}`;
              const el = (
                <circle
                  key={e.symbol}
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  stroke={e.color}
                  strokeWidth="16"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  className="transition-all duration-500"
                  opacity="0.9"
                />
              );
              offset += len;
              return el;
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Holdings</p>
            <p className="num font-mono text-2xl font-semibold text-white">{holdings.toLocaleString("en-US")}</p>
          </div>
        </div>

        <div className="mt-5 grid w-full grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Blended fee</p>
            <p className="num mt-1 font-mono text-xl font-semibold text-neon-cyan">{fee.toFixed(3)}%</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Cost / $10k</p>
            <p className="num mt-1 font-mono text-xl font-semibold text-white">${fmt((fee / 100) * 10000, 2)}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-500">
          Weights normalise to 100%. Fees are illustrative annual expense ratios, not a projection of returns.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Forex demo                                                          */
/* ------------------------------------------------------------------ */

const PAIRS = [
  { symbol: "EUR/USD", price: 1.072, pip: 0.0001, pipValue: 10, decimals: 4 },
  { symbol: "GBP/USD", price: 1.258, pip: 0.0001, pipValue: 10, decimals: 4 },
  { symbol: "USD/JPY", price: 149.5, pip: 0.01, pipValue: 6.69, decimals: 2 },
  { symbol: "AUD/USD", price: 0.655, pip: 0.0001, pipValue: 10, decimals: 4 },
  { symbol: "USD/CAD", price: 1.365, pip: 0.0001, pipValue: 7.33, decimals: 4 },
];

function ForexDemo({ accent }: { accent: string }) {
  const [pairIdx, setPairIdx] = useState(0);
  const [lots, setLots] = useState(1);
  const [leverage, setLeverage] = useState(20);
  const [pips, setPips] = useState(25);
  const pair = PAIRS[pairIdx];
  const notional = lots * 100000 * pair.price;
  const margin = notional / leverage;
  const pipValue = pair.pipValue * lots;
  const pnl = pips * pipValue;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <div>
          <p className="label">Currency pair</p>
          <div className="flex flex-wrap gap-1.5">
            {PAIRS.map((p, i) => (
              <button
                key={p.symbol}
                type="button"
                onClick={() => setPairIdx(i)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                  i === pairIdx
                    ? "border-brand/50 bg-brand/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                }`}
              >
                {p.symbol}
              </button>
            ))}
          </div>
        </div>
        <Slider label="Position size (lots)" value={lots} min={0.1} max={5} step={0.1} onChange={setLots} display={`${lots.toFixed(1)} lots`} accent={accent} />
        <Slider label="Leverage" value={leverage} min={1} max={30} onChange={setLeverage} display={`${leverage}×`} accent={accent} />
        <Slider
          label="Pip move in your favour"
          value={pips}
          min={-150}
          max={150}
          step={5}
          onChange={setPips}
          display={`${pips > 0 ? "+" : ""}${pips} pips`}
          accent={pips >= 0 ? "#2dd4a7" : "#ff6b7a"}
        />
      </div>

      <div>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Pip value", `$${fmt(pipValue, 2)}`],
            ["Notional", `$${fmt(notional, 0)}`],
            ["Margin required", `$${fmt(margin, 2)}`],
            ["Position P&L", `${pnl >= 0 ? "+" : "−"}$${fmt(Math.abs(pnl), 2)}`],
          ].map(([l, v], i) => (
            <div key={l} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{l}</p>
              <p className={`num mt-1 font-mono text-xl font-semibold ${i === 3 ? (pnl >= 0 ? "text-up" : "text-down") : "text-white"}`}>
                {v}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-950/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Pip ladder</p>
            <p className="font-mono text-[10px] text-slate-500">1 pip = {pair.pip}</p>
          </div>
          <div className="mt-4 flex items-end gap-1">
            {Array.from({ length: 21 }, (_, i) => {
              const level = -50 + i * 5;
              const active = Math.abs(level - pips) <= 5;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-sm transition-all duration-300"
                  style={{
                    height: `${10 + Math.abs(level) * 0.35}px`,
                    background: active ? (level >= 0 ? "#2dd4a7" : "#ff6b7a") : "rgba(148,177,226,0.18)",
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[9px] text-slate-600">
            <span>−50</span>
            <span>0</span>
            <span>+50</span>
          </div>
        </div>

        <div className="mt-4 flex gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-500">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
          A standard lot is 100,000 units. At {leverage}× leverage, ${fmt(margin, 0)} of margin controls ${fmt(notional, 0)} of currency.
        </div>
      </div>
    </div>
  );
}
