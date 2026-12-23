"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { transferAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";

export function TransferForm({
  feePct,
  feeFixed,
  min,
  max,
  dailyLimit,
}: {
  feePct: number;
  feeFixed: number;
  min: number;
  max: number;
  dailyLimit: number;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(transferAction, {});
  const [amount, setAmount] = useState("");
  const numeric = Number(amount);
  const fee = Number.isFinite(numeric) && numeric > 0
    ? Math.round((feeFixed + numeric * (feePct / 100)) * 100) / 100
    : 0;

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="label" htmlFor="transfer-recipient">Recipient username or email</label>
        <input id="transfer-recipient" name="recipient" required className="input" placeholder="demo or trader@example.com" />
      </div>
      <div>
        <label className="label" htmlFor="transfer-amount">Amount (USD)</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input
            id="transfer-amount"
            name="amount"
            type="number"
            min={min}
            max={max}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="input pl-8 font-mono"
            placeholder="50"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Min {money(min)} · Max {money(max)} · 24h limit {money(dailyLimit)}
        </p>
      </div>
      <div>
        <label className="label" htmlFor="transfer-note">Note (optional)</label>
        <input id="transfer-note" name="note" maxLength={120} className="input" placeholder="What is this transfer for?" />
      </div>
      {fee > 0 && (
        <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Transfer fee ({feePct}% + {money(feeFixed)})</span>
            <span className="font-mono text-slate-200">{money(fee)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-1.5 font-semibold text-white">
            <span>Total debited</span>
            <span className="font-mono text-brand-bright">{money(numeric + fee)}</span>
          </div>
        </div>
      )}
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
      <SubmitButton className="btn-primary w-full" pendingText="Sending...">
        <Send className="h-4 w-4" /> Send transfer
      </SubmitButton>
    </form>
  );
}
