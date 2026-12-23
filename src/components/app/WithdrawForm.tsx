"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { createWithdrawalAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";
import { DEPOSIT_METHODS } from "@/lib/market";

export function WithdrawForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(createWithdrawalAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="label" htmlFor="withdraw-method">Withdrawal method</label>
        <select id="withdraw-method" name="method" className="input" defaultValue="USDT_TRC20">
          {DEPOSIT_METHODS.map((m) => (
            <option key={m.id} value={m.id} className="bg-ink-900">
              {m.label} ({m.network})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="withdraw-address">Wallet address</label>
        <input id="withdraw-address" name="address" required className="input font-mono text-xs" placeholder="Paste your receiving address" />
      </div>
      <div>
        <label className="label" htmlFor="withdraw-amount">Amount (USD)</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input id="withdraw-amount" name="amount" type="number" min={20} step="1" required className="input pl-8 font-mono" placeholder="100" />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">Minimum $20 · 1% network fee deducted from amount</p>
      </div>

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
