"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Coins, PiggyBank, TrendingUp } from "lucide-react";
import { money } from "@/lib/format";

const PLANS = [
  { id: "basic", name: "Basic", rate: 2, days: 7, min: 250, max: 4999 },
  { id: "classic", name: "Classic", rate: 4, days: 10, min: 5000, max: 19999 },
  { id: "bronze", name: "Bronze", rate: 6, days: 15, min: 20000, max: 49999 },
  { id: "premium", name: "Premium", rate: 10, days: 20, min: 50000, max: 100000 },
];

const PRESETS = [1000, 5000, 10000, 25000, 50000, 100000];

export function ReturnCalculator() {
  const [planId, setPlanId] = useState("basic");
  const [amount, setAmount] = useState(250);

  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
  const safeAmount = Number.isFinite(amount) ? Math.min(plan.max, Math.max(plan.min, amount)) : plan.min;

  const result = useMemo(() => {
    const daily = (safeAmount * plan.rate) / 100;
    const total = daily * plan.days;
    return { daily, total, roi: plan.rate * plan.days, totalReturn: safeAmount + total };
  }, [safeAmount, plan]);

  const choosePlan = (id: string) => {
    const next = PLANS.find((p) => p.id === id);
    if (!next) return;
    setPlanId(id);
    setAmount((prev) => Math.min(next.max, Math.max(next.min, Number.isFinite(prev) ? prev : next.min)));
  };

  const setPreset = (value: number) => {
    setAmount(Math.min(plan.max, Math.max(plan.min, value)));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-vx-border bg-[#12121c] p-6 sm:p-7">
        <h3 className="text-lg font-bold text-white">Select Your Investment</h3>

        <p className="mt-5 text-xs font-medium text-vx-mutedfg">Choose Plan</p>
        <div className="mt-2.5 grid grid-cols-2 gap-3">
          {PLANS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => choosePlan(p.id)}
              className={`rounded-xl border p-3.5 text-left transition ${
                plan.id === p.id
                  ? "border-vx-primary bg-vx-primary/10 shadow-[0_0_0_1px_rgba(168,85,247,0.35)]"
                  : "border-vx-border bg-vx-muted/40 hover:border-vx-primary/40"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">{p.name}</span>
                <span className="text-xs font-bold text-vx-primary">{p.rate}%</span>
              </span>
              <span className="mt-1 block text-[11px] text-vx-mutedfg">
                {money(p.min, { compact: true })} – {p.id === "premium" ? "Unlimited" : money(p.max, { compact: true })}
              </span>
            </button>
          ))}
        </div>

        <label htmlFor="calc-amount" className="mt-6 block text-xs font-medium text-vx-mutedfg">
          Investment Amount (USD)
        </label>
        <div className="mt-2 flex h-12 items-center rounded-xl border border-vx-border bg-vx-bg px-4">
          <span className="mr-2 text-sm text-vx-mutedfg">$</span>
          <input
            id="calc-amount"
            type="number"
            min={plan.min}
            max={plan.max}
            step={50}
            value={amount}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAmount(Number.isFinite(v) ? v : 0);
            }}
            onBlur={() => setAmount(safeAmount)}
            className="w-full bg-transparent font-mono text-lg font-bold text-white outline-none"
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-slate-500">
          <span>Min: {money(plan.min)}</span>
          <span>Max: {money(plan.max)}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((v) => {
            const disabled = v < plan.min || v > plan.max;
            return (
              <button
                key={v}
                type="button"
                disabled={disabled}
                onClick={() => setPreset(v)}
                className={`h-8 rounded-lg border px-3 text-[11px] font-semibold transition ${
                  disabled
                    ? "cursor-not-allowed border-white/5 text-slate-600"
                    : safeAmount === v
                      ? "border-vx-primary bg-vx-primary/15 text-white"
                      : "border-vx-border text-slate-300 hover:border-vx-primary/50"
                }`}
              >
                ${v >= 1000 ? `${v / 1000}K` : v}
              </button>
            );
          })}
        </div>

        <input
          type="range"
          aria-label="Investment amount slider"
          min={plan.min}
          max={plan.max}
          step={50}
          value={safeAmount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="mt-5 w-full accent-[#a855f7]"
        />
      </div>

      <div className="rounded-2xl border border-vx-primary/25 bg-gradient-to-br from-vx-primary/[0.14] via-[#12121c] to-vx-accent/[0.1] p-6 sm:p-7">
        <h3 className="text-lg font-bold text-white">Your Projected Returns</h3>

        <div className="mt-6 space-y-3">
          {[
            { icon: Coins, label: "Daily Profit", sub: `${plan.rate}% of investment`, value: money(result.daily), tone: "text-emerald-400" },
            { icon: CalendarDays, label: "Investment Duration", sub: `${plan.name} plan period`, value: `${plan.days} Days`, tone: "text-white" },
            { icon: TrendingUp, label: "Total Profit", sub: `+${result.roi.toFixed(1)}% gain`, value: money(result.total), tone: "text-vx-primary" },
            { icon: PiggyBank, label: "Total Return", sub: "Capital + Profit", value: money(result.totalReturn), tone: "text-white" },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-black/25 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-vx-accent">
                  <row.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{row.label}</p>
                  <p className="text-[11px] text-vx-mutedfg">{row.sub}</p>
                </div>
              </div>
              <p className={`font-mono text-base font-bold ${row.tone}`}>{row.value}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-vx-mutedfg">After {plan.days} days</p>

        <Link
          href="/register"
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent text-sm font-semibold text-white transition hover:opacity-90"
        >
          Start Earning Now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
