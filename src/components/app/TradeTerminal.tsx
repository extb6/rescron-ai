"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Clock,
  Loader2,
  Minus,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { PriceChart } from "@/components/PriceChart";
import { openTradeAction, closeTradeAction, closeAllTradesAction, type TradeState } from "@/app/actions/trade";
import type { HistoryPoint, RangeKey } from "@/lib/market";

export interface TerminalQuote {
  symbol: string;
  slug: string;
  name: string;
  shortName: string;
  badge: string;
  category: string;
  exchange: string;
  price: number;
  changePct: number;
  decimals: number;
  color: string;
  sparkline: number[];
  maxLeverage: number;
  product: string;
}

export interface TerminalPosition {
  id: number;
  symbol: string;
  name: string;
  category: string;
  side: "long" | "short";
  product: string;
  leverage: number;
  qty: number;
  entry_price: number;
  margin: number;
  fee: number;
  price: number;
  unrealized_pnl: number;
  liquidation_price: number;
  opened_at: string;
  closed_at: string | null;
  close_price: number | null;
  realized_pnl: number | null;
  decimals: number;
}

const CATEGORY_ORDER = ["Stocks", "ETFs", "Bonds", "Commodities", "Crypto", "Forex", "Futures"];
const RANGES: RangeKey[] = ["1D", "1W", "1M", "3M", "1Y"];

function fmtPrice(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtMoney(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function signed(value: number, digits = 2): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function timeAgo(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function TradeTerminal({
  quotes,
  initialSymbol,
  initialCategory,
  positions,
  history,
  balance,
  feePct,
  minMargin,
}: {
  quotes: TerminalQuote[];
  initialSymbol?: string;
  initialCategory?: string;
  positions: TerminalPosition[];
  history: TerminalPosition[];
  balance: number;
  feePct: number;
  minMargin: number;
}) {
  const router = useRouter();
  const [category, setCategory] = useState<string>(
    initialCategory && quotes.some((q) => q.category === initialCategory) ? initialCategory : "All",
  );
  const [search, setSearch] = useState("");
  const [symbol, setSymbol] = useState<string>(
    initialSymbol && quotes.some((q) => q.symbol === initialSymbol) ? initialSymbol : quotes[0]?.symbol ?? "BTC/USD",
  );
  const [side, setSide] = useState<"long" | "short">("long");
  const [leverage, setLeverage] = useState(2);
  const [marginInput, setMarginInput] = useState("100");
  const [range, setRange] = useState<RangeKey>("1D");
  const [chart, setChart] = useState<{ loading: boolean; data: HistoryPoint[]; positive: boolean }>({
    loading: true,
    data: [],
    positive: true,
  });
  const [live, setLive] = useState<Record<string, { price: number; changePct: number }>>(() =>
    Object.fromEntries(quotes.map((q) => [q.symbol, { price: q.price, changePct: q.changePct }])),
  );
  const [closingId, setClosingId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const [state, formAction, pending] = useActionState<TradeState, FormData>(openTradeAction, {});

  const selected = quotes.find((q) => q.symbol === symbol) ?? quotes[0];
  const selectedPrice = selected ? live[selected.symbol]?.price ?? selected.price : 0;
  const selectedChange = selected ? live[selected.symbol]?.changePct ?? selected.changePct : 0;

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return quotes.filter((q) => {
      if (category !== "All" && q.category !== category) return false;
      if (!needle) return true;
      return (
        q.symbol.toLowerCase().includes(needle) ||
        q.name.toLowerCase().includes(needle) ||
        q.shortName.toLowerCase().includes(needle)
      );
    });
  }, [quotes, category, search]);

  const categories = useMemo(
    () => ["All", ...CATEGORY_ORDER.filter((c) => quotes.some((q) => q.category === c))],
    [quotes],
  );

  // Poll the live market feed every 8 seconds.
  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await fetch("/api/markets", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { quotes: { symbol: string; price: number; changePct: number }[] };
        if (cancelled) return;
        const next: Record<string, { price: number; changePct: number }> = {};
        for (const q of json.quotes) next[q.symbol] = { price: q.price, changePct: q.changePct };
        setLive(next);
      } catch {
        /* keep last known prices */
      }
    };
    tick();
    const id = setInterval(tick, 8000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // Load chart history whenever symbol or range changes.
  useEffect(() => {
    let cancelled = false;
    setChart((c) => ({ ...c, loading: true }));
    fetch(`/api/markets/history?symbol=${encodeURIComponent(symbol)}&range=${range}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { history: HistoryPoint[]; positive: boolean } | null) => {
        if (cancelled || !json) return;
        setChart({ loading: false, data: json.history, positive: json.positive });
      })
      .catch(() => {
        if (!cancelled) setChart((c) => ({ ...c, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  // Keep leverage inside the instrument's cap when switching markets.
  useEffect(() => {
    if (!selected) return;
    setLeverage((lev) => Math.min(Math.max(1, lev), selected.maxLeverage));
  }, [selected]);

  // Refresh the server data after a successful order or close.
  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  const margin = Number(marginInput) || 0;
  const maxLev = selected?.maxLeverage ?? 1;
  const notional = margin * leverage;
  const qty = selectedPrice > 0 ? notional / selectedPrice : 0;
  const fee = notional * (feePct / 100);
  const total = margin + fee;
  const liq =
    selected && leverage > 1
      ? side === "long"
        ? selectedPrice * (1 - 1 / leverage)
        : selectedPrice * (1 + 1 / leverage)
      : null;
  const insufficient = total > balance;
  const invalid = !selected || margin < minMargin || margin <= 0 || insufficient;

  const openRows = positions.map((p) => {
    const price = live[p.symbol]?.price ?? p.price;
    const pnl = (price - p.entry_price) * p.qty * (p.side === "long" ? 1 : -1);
    return { ...p, price, pnl, pnlPct: p.margin > 0 ? (pnl / p.margin) * 100 : 0 };
  });
  const marginUsed = openRows.reduce((sum, p) => sum + p.margin, 0);
  const unrealized = openRows.reduce((sum, p) => sum + p.pnl, 0);
  const equity = balance + marginUsed + unrealized;

  const close = (id: number) => {
    setClosingId(id);
    const fd = new FormData();
    fd.set("id", String(id));
    startTransition(() => {
      closeTradeAction(fd).finally(() => {
        setClosingId(null);
        router.refresh();
      });
    });
  };

  const quickMargin = (pct: number) => {
    const usable = Math.max(0, balance / (1 + feePct / 100));
    setMarginInput((Math.floor(usable * pct * 100) / 100).toFixed(2));
  };

  return (
    <div className="space-y-5">
      {/* Account strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Available cash", value: fmtMoney(balance), icon: Wallet, tone: "text-white" },
          { label: "Account value", value: fmtMoney(equity), icon: BarChart3, tone: "text-white" },
          {
            label: "Unrealized P&L",
            value: signed(unrealized),
            icon: unrealized >= 0 ? TrendingUp : TrendingDown,
            tone: unrealized >= 0 ? "text-up" : "text-down",
          },
          { label: "Margin in use", value: fmtMoney(marginUsed), icon: Zap, tone: "text-white" },
        ].map((item) => (
          <div key={item.label} className="neon-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
              <item.icon className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <p className={`num mt-2 font-mono text-lg font-bold ${item.tone}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Terminal */}
      <div className="grid gap-4 xl:grid-cols-[270px_minmax(0,1fr)_330px]">
        {/* Market list */}
        <div className="neon-card flex max-h-[560px] flex-col overflow-hidden p-0">
          <div className="border-b border-white/[0.06] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search markets"
                className="input py-2 pl-8 text-xs"
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                    category === c
                      ? "bg-brand/20 text-white shadow-[inset_0_0_0_1px_rgba(91,168,255,0.4)]"
                      : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 && (
              <p className="p-6 text-center text-xs text-slate-500">No markets match your search.</p>
            )}
            {filtered.map((q) => {
              const p = live[q.symbol]?.price ?? q.price;
              const ch = live[q.symbol]?.changePct ?? q.changePct;
              const active = q.symbol === symbol;
              return (
                <button
                  key={q.symbol}
                  type="button"
                  onClick={() => {
                    setSymbol(q.symbol);
                    setSide("long");
                  }}
                  className={`flex w-full items-center justify-between gap-2 border-b border-white/[0.04] px-3 py-2.5 text-left transition last:border-0 ${
                    active ? "bg-brand/10" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold"
                      style={{ background: `${q.color}1a`, color: q.color }}
                    >
                      {q.badge.slice(0, 2)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-white">{q.symbol}</span>
                      <span className="block truncate text-[10px] text-slate-500">{q.category}</span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="num block font-mono text-[11px] font-semibold text-slate-100">
                      {fmtPrice(p, q.decimals)}
                    </span>
                    <span className={`num block font-mono text-[10px] ${ch >= 0 ? "text-up" : "text-down"}`}>
                      {ch >= 0 ? "+" : ""}
                      {ch.toFixed(2)}%
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart */}
        <div className="neon-card flex flex-col p-0">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] p-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl font-mono text-xs font-bold"
                    style={{ background: `${selected.color}1a`, color: selected.color }}
                  >
                    {selected.badge.slice(0, 2)}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{selected.symbol}</h2>
                      <span className="badge border-white/10 bg-white/[0.03] text-[9px] text-slate-400">
                        {selected.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{selected.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="num font-mono text-2xl font-bold tracking-tight text-white">
                    {fmtPrice(selectedPrice, selected.decimals)}
                  </p>
                  <p className={`num mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-semibold ${selectedChange >= 0 ? "text-up" : "text-down"}`}>
                    {selectedChange >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {selectedChange >= 0 ? "+" : ""}
                    {selectedChange.toFixed(2)}% · 24h
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
                <div className="flex gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
                  {RANGES.map((key) => (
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
                <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  <span>{selected.product}</span>
                  <span className="text-brand-bright">Max {maxLev}x</span>
                </div>
              </div>
              <div className="relative flex-1 px-2 pb-3 pt-2">
                {chart.loading && chart.data.length === 0 ? (
                  <div className="flex h-[280px] items-center justify-center text-slate-600">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                ) : (
                  <PriceChart
                    data={chart.data}
                    positive={chart.positive}
                    decimals={selected.decimals}
                    height={280}
                    kind="price"
                  />
                )}
                <span className="pointer-events-none absolute bottom-4 right-4 font-mono text-[9px] uppercase tracking-widest text-slate-600">
                  Simulated feed
                </span>
              </div>
            </>
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-slate-500">No markets available.</div>
          )}
        </div>

        {/* Order ticket */}
        <div className="neon-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Order ticket</h3>
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {selected?.product ?? "—"}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1">
            <button
              type="button"
              onClick={() => setSide("long")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                side === "long"
                  ? "bg-up/15 text-up shadow-[inset_0_0_0_1px_rgba(45,212,167,0.4)]"
                  : "text-slate-500 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" /> Long
            </button>
            <button
              type="button"
              onClick={() => setSide("short")}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition ${
                side === "short"
                  ? "bg-down/15 text-down shadow-[inset_0_0_0_1px_rgba(255,107,122,0.4)]"
                  : "text-slate-500 hover:text-slate-200"
              }`}
            >
              <TrendingDown className="h-3.5 w-3.5" /> Short
            </button>
          </div>

          <form action={formAction} className="mt-4 space-y-4">
            <input type="hidden" name="symbol" value={selected?.symbol ?? ""} />
            <input type="hidden" name="side" value={side} />
            <input type="hidden" name="leverage" value={leverage} />

            <div>
              <div className="flex items-center justify-between">
                <label className="label mb-0" htmlFor="leverage">
                  Leverage
                </label>
                <span className="num font-mono text-sm font-bold text-brand-bright">{leverage}x</span>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setLeverage((l) => Math.max(1, l - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/5"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <input
                  id="leverage"
                  type="range"
                  min={1}
                  max={maxLev}
                  step={1}
                  value={leverage}
                  onChange={(e) => setLeverage(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/10 accent-[#5ba8ff]"
                />
                <button
                  type="button"
                  onClick={() => setLeverage((l) => Math.min(maxLev, l + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/5"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-600">
                <span>1x</span>
                <span>{maxLev}x</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label mb-0" htmlFor="margin">
                  Margin (USD)
                </label>
                <span className="font-mono text-[10px] text-slate-500">min ${minMargin}</span>
              </div>
              <input
                id="margin"
                name="margin"
                inputMode="decimal"
                value={marginInput}
                onChange={(e) => setMarginInput(e.target.value.replace(/[^0-9.]/g, ""))}
                className="input mt-1.5 font-mono"
                placeholder="0.00"
              />
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[0.25, 0.5, 0.75, 1].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => quickMargin(p)}
                    className="rounded-lg border border-white/[0.07] bg-white/[0.02] py-1 text-[10px] font-semibold text-slate-400 transition hover:border-brand/40 hover:text-white"
                  >
                    {p === 1 ? "Max" : `${p * 100}%`}
                  </button>
                ))}
              </div>
            </div>

            <dl className="space-y-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Notional</dt>
                <dd className="num font-mono text-slate-200">{fmtMoney(notional)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Units</dt>
                <dd className="num font-mono text-slate-200">
                  {qty > 0 ? qty.toLocaleString("en-US", { maximumFractionDigits: 6 }) : "0"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Trading fee ({feePct}%)</dt>
                <dd className="num font-mono text-slate-200">{fmtMoney(fee)}</dd>
              </div>
              <div className="flex justify-between border-t border-white/[0.06] pt-1.5">
                <dt className="text-slate-400">Total debit</dt>
                <dd className={`num font-mono font-semibold ${insufficient ? "text-down" : "text-white"}`}>
                  {fmtMoney(total)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Est. liquidation</dt>
                <dd className="num font-mono text-slate-300">
                  {liq && selected ? fmtPrice(liq, selected.decimals) : "—"}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={pending || invalid}
              className={`w-full rounded-xl py-3 text-sm font-bold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-50 ${
                side === "long"
                  ? "bg-up/15 text-up shadow-[inset_0_0_0_1px_rgba(45,212,167,0.45)] hover:bg-up/25"
                  : "bg-down/15 text-down shadow-[inset_0_0_0_1px_rgba(255,107,122,0.45)] hover:bg-down/25"
              }`}
            >
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Placing…
                </span>
              ) : (
                `${side === "long" ? "Open long" : "Open short"} · ${leverage}x`
              )}
            </button>

            {state.error && (
              <p className="flex items-start gap-1.5 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-[11px] leading-relaxed text-neon-red">
                <X className="mt-0.5 h-3 w-3 shrink-0" /> {state.error}
              </p>
            )}
            {state.success && (
              <p className="flex items-start gap-1.5 rounded-lg border border-up/30 bg-up/10 px-3 py-2 text-[11px] leading-relaxed text-up">
                <Check className="mt-0.5 h-3 w-3 shrink-0" /> {state.success}
              </p>
            )}
            {insufficient && !state.error && (
              <p className="text-[11px] text-slate-500">
                Not enough cash. Reduce margin or use the Max button.
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Open positions */}
      <div className="neon-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-white">Open positions</h3>
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-400">
              {openRows.length}
            </span>
          </div>
          {openRows.length > 0 && (
            <form action={closeAllTradesAction}>
              <button type="submit" className="btn-ghost px-3 py-1.5 text-[11px]">
                Close all
              </button>
            </form>
          )}
        </div>
        {openRows.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-slate-400">No open positions yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Pick a market above, choose long or short, and size your margin to open your first trade.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  <th className="px-5 py-3 font-medium">Market</th>
                  <th className="px-3 py-3 font-medium">Side</th>
                  <th className="px-3 py-3 font-medium">Leverage</th>
                  <th className="px-3 py-3 text-right font-medium">Size</th>
                  <th className="px-3 py-3 text-right font-medium">Entry</th>
                  <th className="px-3 py-3 text-right font-medium">Mark</th>
                  <th className="px-3 py-3 text-right font-medium">Margin</th>
                  <th className="px-3 py-3 text-right font-medium">Unrealized P&L</th>
                  <th className="px-3 py-3 text-right font-medium">Liq. price</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {openRows.map((p) => (
                  <tr key={p.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-white">{p.symbol}</p>
                      <p className="text-[10px] text-slate-500">
                        {p.product} · {timeAgo(p.opened_at)}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          p.side === "long" ? "bg-up/10 text-up" : "bg-down/10 text-down"
                        }`}
                      >
                        {p.side}
                      </span>
                    </td>
                    <td className="num px-3 py-3 font-mono text-slate-200">{p.leverage}x</td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">
                      {p.qty.toLocaleString("en-US", { maximumFractionDigits: 5 })}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">
                      {fmtPrice(p.entry_price, p.decimals)}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-100">
                      {fmtPrice(p.price, p.decimals)}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">{fmtMoney(p.margin)}</td>
                    <td className="px-3 py-3 text-right">
                      <p className={`num font-mono font-semibold ${p.pnl >= 0 ? "text-up" : "text-down"}`}>
                        {signed(p.pnl)}
                      </p>
                      <p className={`num font-mono text-[10px] ${p.pnl >= 0 ? "text-up" : "text-down"}`}>
                        {p.pnl >= 0 ? "+" : ""}
                        {p.pnlPct.toFixed(2)}%
                      </p>
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-500">
                      {fmtPrice(p.liquidation_price, p.decimals)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => close(p.id)}
                        disabled={closingId === p.id}
                        className="btn-ghost px-2.5 py-1.5 text-[11px]"
                      >
                        {closingId === p.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Close"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Closed positions */}
      <div className="neon-card overflow-hidden p-0">
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-4">
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          <h3 className="text-sm font-semibold text-white">Trade history</h3>
          <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {history.length}
          </span>
        </div>
        {history.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-slate-500">Closed positions will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  <th className="px-5 py-3 font-medium">Market</th>
                  <th className="px-3 py-3 font-medium">Side</th>
                  <th className="px-3 py-3 font-medium">Leverage</th>
                  <th className="px-3 py-3 text-right font-medium">Entry</th>
                  <th className="px-3 py-3 text-right font-medium">Exit</th>
                  <th className="px-3 py-3 text-right font-medium">Margin</th>
                  <th className="px-5 py-3 text-right font-medium">Realized P&L</th>
                </tr>
              </thead>
              <tbody>
                {history.map((p) => (
                  <tr key={p.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-white">{p.symbol}</p>
                      <p className="text-[10px] text-slate-500">
                        {p.closed_at ? timeAgo(p.closed_at) : "—"}
                        {p.closed_at && p.closed_at !== p.opened_at ? ` · held ${timeAgo(p.opened_at).replace(" ago", "")}` : ""}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          p.side === "long" ? "bg-up/10 text-up" : "bg-down/10 text-down"
                        }`}
                      >
                        {p.side}
                      </span>
                    </td>
                    <td className="num px-3 py-3 font-mono text-slate-300">{p.leverage}x</td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">
                      {fmtPrice(p.entry_price, p.decimals)}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">
                      {p.close_price ? fmtPrice(p.close_price, p.decimals) : "—"}
                    </td>
                    <td className="num px-3 py-3 text-right font-mono text-slate-300">{fmtMoney(p.margin)}</td>
                    <td
                      className={`num px-5 py-3 text-right font-mono font-semibold ${
                        (p.realized_pnl ?? 0) >= 0 ? "text-up" : "text-down"
                      }`}
                    >
                      {signed(p.realized_pnl ?? 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
