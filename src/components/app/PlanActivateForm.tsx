"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Gift, Zap } from "lucide-react";
import { activatePlanAction, type ActionState } from "@/app/actions/rewards";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";

export function PlanActivateForm({
  plan,
  balance,
}: {
  plan: {
    id: number;
    name: string;
    amount_type: string;
    min_amount: number;
    max_amount: number;
    fixed_amount: number;
    unlock_level: number;
  };
  balance: number;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(activatePlanAction, {});
  const [amount, setAmount] = useState(
    plan.amount_type === "fixed" ? String(plan.fixed_amount) : String(plan.min_amount),
  );
  const numeric = Number(amount);
  const insufficient = Number.isFinite(numeric) && numeric > balance;

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      {plan.unlock_level > 0 && (
        <p className="mb-3 flex items-start gap-2 rounded-xl border border-neon-violet/25 bg-neon-violet/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-neon-violet">
          <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Activating unlocks loyalty level {plan.unlock_level} and its bonus reward automatically.
        </p>
      )}
      <form action={formAction} className="space-y-3">
          <input type="hidden" name="plan_id" value={plan.id} />
          {plan.amount_type === "fixed" ? (
            <div className="rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
              <input type="hidden" name="amount" value={plan.fixed_amount} />
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Fixed allocation</p>
              <p className="font-mono text-lg font-bold text-white">{money(plan.fixed_amount)}</p>
            </div>
          ) : (
            <label className="block">
              <span className="label">Allocation (USD)</span>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
                <input
                  name="amount"
                  type="number"
                  min={plan.min_amount}
                  max={plan.max_amount}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="input pl-8 font-mono"
                />
              </div>
              <span className="mt-1 block text-[10px] text-slate-500">
                Min {money(plan.min_amount)} · Max {money(plan.max_amount)}
              </span>
            </label>
          )}
          {insufficient && (
            <p className="text-[11px] text-neon-amber">Insufficient balance — deposit funds to activate this plan.</p>
          )}
          <SubmitButton className="btn-primary w-full" pendingText="Activating…">
            <Zap className="h-4 w-4" /> Activate plan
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
        </form>
    </div>
  );
}
