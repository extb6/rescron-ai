"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Search, TrendingUp, Zap } from "lucide-react";
import { openPortfolioTradeAction, syncPortfolioTradesAction, type ActionState } from "@/app/actions/portfolio";
import { SubmitButton } from "@/components/app/SubmitButton";
import { LiveTradeCard, type LiveTrade } from "@/components/app/LiveTradeCard";
import { money } from "@/lib/format";

export type TerminalInstrument = { symbol: string; name: string; category: string; price: number };

export function PortfolioTerminal({
  tradeType,
  typeName,
  accent,
  instruments,
  settings,
  active,
  blocked = false,
}: {
  tradeType: string;
  typeName: string;
  accent: string;
  instruments: TerminalInstrument[];
  settings: { minStake: number; maxStake: number; feePct: number; durations: { minutes: number; label: string }[]; maxLeverage: number };
  active: LiveTrade[];
  blocked?: boolean;
}) {
  const router = useRouter();
  const [state, action] = useActionState<ActionState, FormData>(openPortfolioTradeAction, {});
  const [query, setQuery] = useState("");
  const [symbol, setSymbol] = useState(instruments[0]?.symbol ?? "");
  const [side, setSide] = useState<"long" | "short">("long");
  const [amount, setAmount] = useState(String(settings.minStake));
  const [duration, setDuration] = useState(settings.durations[0]?.minutes ?? 60);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return instruments;
    return instruments.filter((i) => i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }, [instruments, query]);

  const selected = instruments.find((i) => i.symbol === symbol) ?? filtered[0];

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  useEffect(() => {
    if (!active.length) return;
    const id = setInterval(async () => {
      try {
        await syncPortfolioTradesAction();
      } catch {
        /* ignore */
      }
      router.refresh();
    }, 20000);
    return () => clearInterval(id);
  }, [active.length, router]);

  const numericAmount = Number(amount);
  const stakeError =
    Number.isFinite(numericAmount) && numericAmount > 0
      ? numericAmount < settings.minStake
        ? `Minimum stake is ${money(settings.minStake)}.`
        : numericAmount > settings.maxStake
          ? `Maximum stake is ${money(settings.maxStake)}.`
          : ""
      : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
      {/* Market list + ticket */}
      <div className="space-y-5">
        <section className="neon-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">{typeName} markets</h2>
              <p className="mt-0.5 text-[11px] text-slate-500">{instruments.length} instruments available · up to {settings.maxLeverage}× leverage</p>
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search markets…"
                className="input h-9 py-1.5 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="mt-4 max-h-[300px] space-y-1 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">No markets match your search.</p>
            ) : (
              filtered.map((i) => {
                const on = selected?.symbol === i.symbol;
                return (
                  <button
                    key={i.symbol}
                    type="button"
                    onClick={() => setSymbol(i.symbol)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      on ? "border-brand/45 bg-brand/10" : "border-transparent hover:border-white/10 hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/30 font-mono text-[9px] font-bold text-slate-300">
                        {i.symbol.slice(0, 4)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-white">{i.symbol}</span>
                        <span className="block truncate text-[10px] text-slate-500">{i.name} · {i.category}</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-slate-300">{i.price.toFixed(i.price < 10 ? 4 : 2)}</span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="neon-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Clock className="h-4 w-4 text-brand-bright" /> Active {typeName.toLowerCase()} trades
            </h2>
            <span className="badge border-brand/25 bg-brand/10 text-brand-bright">{active.length} open</span>
          </div>
          {active.length === 0 ? (
            <div className="py-10 text-center">
              <TrendingUp className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-3 text-sm text-slate-400">No open trades yet</p>
              <p className="mt-1 text-xs text-slate-500">Place your first trade using the order ticket. Profit accrues over the duration and settles automatically.</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {active.map((t) => (
                <LiveTradeCard key={t.id} trade={t} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Order ticket */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <section className="neon-card border-white/15">
          <h2 className="text-sm font-semibold text-white">Order ticket</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            Choose a market, direction, stake and duration. A platform fee of {settings.feePct}% is deducted from the payout when the trade settles.
          </p>

          {blocked ? (
            <p className="mt-4 rounded-xl border border-neon-red/30 bg-neon-red/10 px-3.5 py-3 text-xs text-neon-red">
              Trading is currently restricted on your account. Contact support for assistance.
            </p>
          ) : (
            <form action={action} className="mt-4 space-y-4">
              <input type="hidden" name="trade_type" value={tradeType} />
              <input type="hidden" name="symbol" value={selected?.symbol ?? ""} />
              <input type="hidden" name="side" value={side} />
              <input type="hidden" name="duration" value={duration} />

              <div className="rounded-xl border border-white/10 bg-black/30 px-3.5 py-3">
                <p className="text-[10px] uppercase tracking-widest text-slate-500">Selected market</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white">{selected?.symbol ?? "—"}</p>
                  <p className="font-mono text-sm text-slate-300">{selected ? selected.price.toFixed(selected.price < 10 ? 4 : 2) : "—"}</p>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-slate-500">{selected?.name ?? "Choose a market from the list"}</p>
              </div>

              <div>
                <span className="label">Direction</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSide("long")}
                    aria-pressed={side === "long"}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      side === "long"
                        ? "border-neon-lime/50 bg-neon-lime/15 text-neon-lime"
                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                    }`}
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" /> Long
                  </button>
                  <button
                    type="button"
                    onClick={() => setSide("short")}
                    aria-pressed={side === "short"}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      side === "short"
                        ? "border-neon-red/50 bg-neon-red/15 text-neon-red"
                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                    }`}
                  >
                    <ArrowDownRight className="h-3.5 w-3.5" /> Short
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="label">Stake (USD)</span>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
                  <input
                    name="amount"
                    type="number"
                    min={settings.minStake}
                    max={settings.maxStake}
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="input pl-8 font-mono"
                  />
                </div>
                <span className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Min {money(settings.minStake)} · Max {money(settings.maxStake)}</span>
                  {stakeError && <span className="text-neon-amber">{stakeError}</span>}
                </span>
              </label>

              <label className="block">
                <span className="label">Duration</span>
                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="input">
                  {settings.durations.map((d) => (
                    <option key={d.minutes} value={d.minutes} className="bg-ink-900">
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>

              <SubmitButton className="btn-primary w-full py-3" pendingText="Opening trade…">
                <Zap className="h-4 w-4" /> Place {side === "long" ? "Long" : "Short"} trade
              </SubmitButton>

              {state.error && (
                <p className="flex items-start gap-2 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-[11px] text-neon-red">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
                </p>
              )}
              {state.success && (
                <p className="flex items-start gap-2 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-[11px] text-neon-lime">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
                </p>
              )}
              <p className="text-center text-[10px] leading-relaxed text-slate-500" style={{ color: `${accent}99` }}>
                Trades settle automatically when the timer ends. Principal plus profit, less the platform fee, is credited to your balance.
              </p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
