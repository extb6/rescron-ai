"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Send } from "lucide-react";
import { createWithdrawalAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";
import type { UserMethodOption } from "./DepositForm";

export function WithdrawForm({
  methods,
  globalFeePct,
}: {
  methods: UserMethodOption[];
  globalFeePct: number;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(createWithdrawalAction, {});
  const [slug, setSlug] = useState(methods[0]?.slug ?? "");
  const selected = methods.find((m) => m.slug === slug) ?? methods[0];
  const min = selected?.min_amount ?? 20;
  const feePct = globalFeePct + (selected?.fee_pct ?? 0);

  if (methods.length === 0) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
        Withdrawal methods are currently unavailable. Please check back shortly.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="label">Withdrawal method</span>
        <select
          id="withdraw-method"
          name="method"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="input"
        >
          {methods.map((m) => (
            <option key={m.slug} value={m.slug} className="bg-ink-900">
              {m.name}
            </option>
          ))}
        </select>
      </label>

      {selected?.instructions && (
        <p className="flex items-start gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neon-amber" />
          {selected.instructions}
        </p>
      )}

      <label className="block">
        <span className="label">
          {selected?.network && !selected.name.includes(selected.network)
            ? `Destination (${selected.network})`
            : "Destination details"}
        </span>
        <input
          id="withdraw-address"
          name="address"
          required
          className="input font-mono text-xs"
          placeholder={selected?.network ? `Paste your ${selected.network} receiving address` : "Enter your receiving details"}
        />
      </label>

      <label className="block">
        <span className="label">Amount (USD)</span>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input
            id="withdraw-amount"
            name="amount"
            type="number"
            min={min}
            max={selected?.max_amount}
            step="1"
            required
            className="input pl-8 font-mono"
            placeholder="100"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Min {money(min)} · Max {money(selected?.max_amount ?? 100000)} · {feePct}% processing fee
        </p>
      </label>

      {state.error && (
        <p className="flex items-start gap-2 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-xs text-neon-red">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
        </p>
      )}
      {state.success && (
        <p className="flex items-start gap-2 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-xs text-neon-lime">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
        </p>
      )}

      <SubmitButton className="btn-primary w-full" pendingText="Submitting...">
        <Send className="h-4 w-4" /> Request withdrawal
      </SubmitButton>
    </form>
  );
}
