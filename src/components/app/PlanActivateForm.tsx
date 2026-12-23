"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Lock, Zap } from "lucide-react";
import { activatePlanAction, type ActionState } from "@/app/actions/rewards";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";

export function PlanActivateForm({
  plan,
  balance,
  userLevel,
  levelName,
}: {
  plan: {
    id: number;
    name: string;
    amount_type: string;
    min_amount: number;
    max_amount: number;
    fixed_amount: number;
    required_referral_level: number;
  };
  balance: number;
  userLevel: number;
  levelName?: string;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(activatePlanAction, {});
  const [amount, setAmount] = useState(
    plan.amount_type === "fixed" ? String(plan.fixed_amount) : String(plan.min_amount),
  );
  const locked = userLevel < plan.required_referral_level;
  const numeric = Number(amount);
  const insufficient = !locked && Number.isFinite(numeric) && numeric > balance;

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      {locked ? (
        <div className="rounded-xl border border-neon-amber/25 bg-neon-amber/5 px-3.5 py-3 text-xs text-neon-amber">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="h-3.5 w-3.5" /> Unlocks at referral level {plan.required_referral_level}
            {levelName ? ` (${levelName})` : ""}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Invite more traders to reach this level and unlock {plan.name}.
          </p>
          <a href="/app/referrals" className="mt-2 inline-block font-semibold text-brand-bright hover:underline">
            View referral progress →
          </a>
        </div>
      ) : (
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
      )}
    </div>
  );
}
