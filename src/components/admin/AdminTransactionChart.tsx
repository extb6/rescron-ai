"use client";

import { useMemo, useState } from "react";

export type ChartPoint = { label: string; credit: number; debit: number };
export type ChartTab = "transactions" | "deposits" | "withdrawals" | "investments";
export type ChartRange = "7d" | "30d" | "1y" | "ytd";
export type ChartData = Record<ChartTab, Record<ChartRange, ChartPoint[]>>;

const TABS: { key: ChartTab; label: string }[] = [
  { key: "transactions", label: "Transactions" },
  { key: "deposits", label: "Deposits" },
  { key: "withdrawals", label: "Withdrawals" },
  { key: "investments", label: "Investments" },
];

const RANGES: { key: ChartRange; label: string }[] = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "1y", label: "1Y" },
  { key: "ytd", label: "YTD" },
];

const CREDIT = "#2dd4a7";
const DEBIT = "#ff6b7a";

function niceMax(value: number) {
  if (value <= 0) return 100;
  const exp = Math.floor(Math.log10(value));
  const base = 10 ** exp;
  const f = value / base;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nice * base;
}

function axisLabel(v: number) {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}K`;
  return String(Math.round(v));
}

function smoothPath(points: { x: number; y: number }[], bottom: number) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = Math.min(bottom, Math.max(0, p1.y + (p2.y - p0.y) / 6));
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = Math.min(bottom, Math.max(0, p2.y - (p3.y - p1.y) / 6));
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

const W = 640;
const H = 286;
const PAD = { left: 64, right: 18, top: 18, bottom: 38 };
const PW = W - PAD.left - PAD.right;
const PH = H - PAD.top - PAD.bottom;

export function AdminTransactionChart({ data }: { data: ChartData }) {
  const [tab, setTab] = useState<ChartTab>("transactions");
  const [range, setRange] = useState<ChartRange>("7d");
  const [hover, setHover] = useState<number | null>(null);

  const points = data[tab]?.[range] ?? [];

  const model = useMemo(() => {
    const rawMax = Math.max(100, ...points.map((p) => Math.max(p.credit, p.debit)));
    const yMax = niceMax(rawMax * 1.08);
    const n = points.length;
    const xs = points.map((_, i) => (n <= 1 ? PAD.left + PW / 2 : PAD.left + (i / (n - 1)) * PW));
    const y = (v: number) => PAD.top + PH - (v / yMax) * PH;
    const creditPts = points.map((p, i) => ({ x: xs[i], y: y(p.credit) }));
    const debitPts = points.map((p, i) => ({ x: xs[i], y: y(p.debit) }));
    const creditLine = smoothPath(creditPts, PAD.top + PH);
    const debitLine = smoothPath(debitPts, PAD.top + PH);
    const area = (line: string, pts: { x: number; y: number }[]) => {
      if (!pts.length) return "";
      return `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${PAD.top + PH} L ${pts[0].x.toFixed(1)} ${PAD.top + PH} Z`;
    };
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ value: yMax * t, y: PAD.top + PH - t * PH }));
    const labelEvery = n <= 7 ? 1 : n <= 12 ? 1 : n <= 16 ? 2 : 5;
    return {
      yMax,
      xs,
      creditPts,
      debitPts,
      creditArea: area(creditLine, creditPts),
      debitArea: area(debitLine, debitPts),
      creditLine,
      debitLine,
      ticks,
      labelEvery,
    };
  }, [points]);

  const showDots = points.length <= 14;
  const active = hover !== null && points[hover] ? points[hover] : null;

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    if (!points.length) return;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < model.xs.length; i++) {
      const d = Math.abs(model.xs[i] - x);
      if (d < best) {
        best = d;
        nearest = i;
      }
    }
    setHover(nearest);
  }

  return (
    <section className="adm-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-white">Transaction History</h2>
          <p className="adm-caption mt-1">Daily volume · USD</p>
        </div>
        {active && (
          <div className="rounded-xl border border-white/10 bg-ink-900/90 px-3 py-2 text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">{active.label}</p>
            <p className="mt-0.5 font-mono text-[11px] text-emerald-300">Credit {axisLabel(active.credit)}</p>
            <p className="font-mono text-[11px] text-rose-300">Debit {axisLabel(active.debit)}</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-1">
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setHover(null);
                }}
                className={`rounded-xl px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition ${
                  on
                    ? "border border-brand/30 bg-brand/20 text-white shadow-[0_0_20px_-10px_rgba(59,140,255,0.9)]"
                    : "border border-transparent text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <div className="inline-flex gap-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1">
          {RANGES.map((r) => {
            const on = range === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setRange(r.key);
                  setHover(null);
                }}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                  on ? "bg-white/10 text-white" : "text-slate-500 hover:text-white"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-5">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: CREDIT, boxShadow: "0 0 10px rgba(45,212,167,0.7)" }} /> Credit
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: DEBIT, boxShadow: "0 0 10px rgba(255,107,122,0.7)" }} /> Debit
        </span>
      </div>

      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`${tab} chart`}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="admCreditFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CREDIT} stopOpacity="0.28" />
              <stop offset="100%" stopColor={CREDIT} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="admDebitFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={DEBIT} stopOpacity="0.2" />
              <stop offset="100%" stopColor={DEBIT} stopOpacity="0" />
            </linearGradient>
          </defs>

          {model.ticks.map((t, i) => (
            <g key={i}>
              <line x1={PAD.left} x2={W - PAD.right} y1={t.y} y2={t.y} stroke="rgba(148,177,226,0.1)" strokeDasharray="3 5" />
              <text x={PAD.left - 10} y={t.y + 3} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="ui-monospace, monospace">
                {axisLabel(t.value)}
              </text>
            </g>
          ))}
          <line x1={PAD.left} x2={W - PAD.right} y1={PAD.top + PH} y2={PAD.top + PH} stroke="rgba(148,177,226,0.22)" />

          {model.debitArea && <path d={model.debitArea} fill="url(#admDebitFill)" />}
          {model.creditArea && <path d={model.creditArea} fill="url(#admCreditFill)" />}
          {model.debitLine && <path d={model.debitLine} fill="none" stroke={DEBIT} strokeWidth="2.4" strokeLinecap="round" />}
          {model.creditLine && <path d={model.creditLine} fill="none" stroke={CREDIT} strokeWidth="2.4" strokeLinecap="round" />}

          {showDots &&
            model.creditPts.map((p, i) => (
              <circle key={`c-${i}`} cx={p.x} cy={p.y} r="3.2" fill="#081020" stroke={CREDIT} strokeWidth="2" />
            ))}
          {showDots &&
            model.debitPts.map((p, i) => (
              <circle key={`d-${i}`} cx={p.x} cy={p.y} r="3.2" fill="#081020" stroke={DEBIT} strokeWidth="2" />
            ))}

          {hover !== null && points[hover] && (
            <g>
              <line x1={model.xs[hover]} x2={model.xs[hover]} y1={PAD.top} y2={PAD.top + PH} stroke="rgba(255,255,255,0.25)" strokeDasharray="3 4" />
              <circle cx={model.xs[hover]} cy={model.creditPts[hover].y} r="4.5" fill="#fff" stroke={CREDIT} strokeWidth="2.5" />
              <circle cx={model.xs[hover]} cy={model.debitPts[hover].y} r="4.5" fill="#fff" stroke={DEBIT} strokeWidth="2.5" />
            </g>
          )}

          {points.map((p, i) => {
            if (i % model.labelEvery !== 0 && i !== points.length - 1) return null;
            return (
              <text
                key={`x-${i}`}
                x={model.xs[i]}
                y={H - 10}
                textAnchor={i === 0 ? "start" : i === points.length - 1 ? "end" : "middle"}
                fontSize="10"
                fill="#64748b"
                fontFamily="ui-monospace, monospace"
              >
                {p.label}
              </text>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
