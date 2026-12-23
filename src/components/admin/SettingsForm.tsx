"use client";

import { useActionState } from "react";
import { Check, Loader2, Save, X } from "lucide-react";
import { saveSettingsAction } from "@/app/actions/admin";

type State = { error?: string; success?: string };

export function SettingsForm({
  values,
}: {
  values: {
    trade_fee_pct: string;
    trade_min_margin: string;
    deposit_min: string;
    deposit_fee_pct: string;
    withdraw_min: string;
    withdraw_fee_pct: string;
  };
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(saveSettingsAction, {});

  const fields: { name: keyof typeof values; label: string; hint: string; suffix: string; step: string }[] = [
    { name: "trade_fee_pct", label: "Trading fee", hint: "Charged on notional per side when opening a position.", suffix: "%", step: "0.01" },
    { name: "trade_min_margin", label: "Minimum margin", hint: "Smallest margin allowed for a single order.", suffix: "USD", step: "1" },
    { name: "deposit_min", label: "Minimum deposit", hint: "Deposits below this are rejected.", suffix: "USD", step: "1" },
    { name: "deposit_fee_pct", label: "Deposit fee", hint: "Applied when a deposit is created.", suffix: "%", step: "0.1" },
    { name: "withdraw_min", label: "Minimum withdrawal", hint: "Withdrawal requests below this are rejected.", suffix: "USD", step: "1" },
    { name: "withdraw_fee_pct", label: "Withdrawal fee", hint: "Deducted from the requested amount.", suffix: "%", step: "0.1" },
  ];

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.name} className="block">
            <span className="label">{f.label}</span>
            <span className="relative block">
              <input
                name={f.name}
                type="number"
                step={f.step}
                min="0"
                defaultValue={values[f.name]}
                className="input pr-14 font-mono"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                {f.suffix}
              </span>
            </span>
            <span className="mt-1.5 block text-[11px] leading-relaxed text-slate-500">{f.hint}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-sm">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Saving…" : "Save settings"}
        </button>
        {state.error && (
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-red">
            <X className="h-3.5 w-3.5" /> {state.error}
          </span>
        )}
        {state.success && (
          <span className="inline-flex items-center gap-1.5 text-xs text-up">
            <Check className="h-3.5 w-3.5" /> {state.success}
          </span>
        )}
      </div>
    </form>
  );
}
