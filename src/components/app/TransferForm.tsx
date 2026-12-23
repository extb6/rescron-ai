"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { transferAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";

export function TransferForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(transferAction, {});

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
          <input id="transfer-amount" name="amount" type="number" min={10} step="1" required className="input pl-8 font-mono" placeholder="50" />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">Minimum $10 · 1% transfer fee</p>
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

      <SubmitButton className="btn-primary w-full" pendingText="Sending...">
        <Send className="h-4 w-4" /> Send transfer
      </SubmitButton>
    </form>
  );
}
