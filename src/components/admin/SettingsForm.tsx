"use client";

import { useActionState } from "react";
import { Check, Loader2, Save, X } from "lucide-react";
import { saveSettingsAction } from "@/app/actions/admin";

type State = { error?: string; success?: string };

export type SettingsValues = {
  trade_fee_pct: string;
  trade_min_margin: string;
  deposit_min: string;
  deposit_fee_pct: string;
  withdraw_min: string;
  withdraw_fee_pct: string;
  transfer_fee_pct: string;
  transfer_fee_fixed: string;
  transfer_min: string;
  transfer_max: string;
  transfer_daily_limit: string;
  referral_pct: string;
};

const GROUPS: { title: string; fields: { name: keyof SettingsValues; label: string; hint: string; suffix: string; step: string }[] }[] = [
  {
    title: "Trading, deposits & withdrawals",
    fields: [
      { name: "trade_fee_pct", label: "Trading fee", hint: "Charged on notional per side when opening a position.", suffix: "%", step: "0.01" },
      { name: "trade_min_margin", label: "Minimum margin", hint: "Smallest margin allowed for a single order.", suffix: "USD", step: "1" },
      { name: "deposit_min", label: "Minimum deposit", hint: "Deposits below this are rejected.", suffix: "USD", step: "1" },
      { name: "deposit_fee_pct", label: "Deposit fee", hint: "Applied when a deposit is created.", suffix: "%", step: "0.1" },
      { name: "withdraw_min", label: "Minimum withdrawal", hint: "Withdrawal requests below this are rejected.", suffix: "USD", step: "1" },
      { name: "withdraw_fee_pct", label: "Withdrawal fee", hint: "Deducted from the requested amount.", suffix: "%", step: "0.1" },
    ],
  },
  {
    title: "Funds transfers & referrals",
    fields: [
      { name: "transfer_fee_pct", label: "Transfer fee (%)", hint: "Percentage of each user-to-user transfer.", suffix: "%", step: "0.01" },
      { name: "transfer_fee_fixed", label: "Transfer fee (fixed)", hint: "Flat fee added on top of the percentage.", suffix: "USD", step: "0.01" },
      { name: "transfer_min", label: "Minimum transfer", hint: "Smallest amount a user can send.", suffix: "USD", step: "1" },
      { name: "transfer_max", label: "Maximum transfer", hint: "Largest amount per single transfer.", suffix: "USD", step: "1" },
      { name: "transfer_daily_limit", label: "24-hour transfer limit", hint: "Maximum total sent per user in 24 hours.", suffix: "USD", step: "1" },
      { name: "referral_pct", label: "First-deposit referral commission", hint: "Paid to the referrer after their invitee's first approved deposit.", suffix: "%", step: "0.1" },
    ],
  },
];

export function SettingsForm({ values }: { values: SettingsValues }) {
  const [state, formAction, pending] = useActionState<State, FormData>(saveSettingsAction, {});

  return (
    <form action={formAction} className="space-y-6">
      {GROUPS.map((g, i) => (
        <div key={g.title} id={i === 1 ? "transfers" : undefined} className={i > 0 ? "border-t border-white/10 pt-6" : ""}>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">{g.title}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.fields.map((f) => (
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
        </div>
      ))}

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
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime">
            <Check className="h-3.5 w-3.5" /> {state.success}
          </span>
        )}
      </div>
    </form>
  );
}
