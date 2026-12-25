"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Power } from "lucide-react";
import { activateTradeAccountAction, type ActionState } from "@/app/actions/portfolio";
import { SubmitButton } from "@/components/app/SubmitButton";

export function ActivateAccountButton({ tradeType, label = "Activate account" }: { tradeType: string; label?: string }) {
  const [state, action] = useActionState<ActionState, FormData>(activateTradeAccountAction, {});
  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="trade_type" value={tradeType} />
      <SubmitButton className="btn-primary w-full px-4 py-2.5 text-xs" pendingText="Activating…">
        <Power className="h-3.5 w-3.5" /> {label}
      </SubmitButton>
      {state.error && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-neon-red">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
        </p>
      )}
      {state.success && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-neon-lime">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
        </p>
      )}
    </form>
  );
}
