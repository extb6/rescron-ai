"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { saveBonusRuleAction, type ActionState } from "@/app/actions/admin";

export type BonusRuleValues = {
  id: number;
  name: string;
  feature_slug: string;
  trigger_event: string;
  reward_type: string;
  amount: number;
  percentage: number;
  description: string;
  status: boolean;
};

const TRIGGERS = [
  ["plan_activation", "Plan activated"],
  ["bot_activation", "SpotGride Bot activated"],
  ["first_deposit", "First approved deposit"],
  ["deposit", "Every approved deposit"],
  ["referral_signup", "Referral signs up"],
  ["trade_profit", "Trade profit earned"],
];

export function BonusRuleForm({
  features,
  initial,
  onDone,
}: {
  features: { slug: string; name: string }[];
  initial?: BonusRuleValues;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveBonusRuleAction, {});
  const [rewardType, setRewardType] = useState(initial?.reward_type === "percentage" ? "percentage" : "fixed");

  return (
    <form action={formAction} className="space-y-4">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <label className="block">
        <span className="label">Bonus name</span>
        <input name="name" required defaultValue={initial?.name || ""} placeholder="e.g. Futures Launch Reward" className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Feature</span>
          <select name="feature_slug" defaultValue={initial?.feature_slug || "all"} className="input">
            <option value="all">All features</option>
            <option value="ai-bots">SpotGride Bots</option>
            {features.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label">Trigger event</span>
          <select name="trigger_event" defaultValue={initial?.trigger_event || "plan_activation"} className="input">
            {TRIGGERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      <div>
        <span className="label">Reward type</span>
        <div className="grid grid-cols-2 gap-2">
          {(["fixed", "percentage"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setRewardType(t)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                rewardType === t ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-black/30 text-slate-400"
              }`}
            >
              {t === "fixed" ? "Fixed amount (USD)" : "Percentage (%)"}
            </button>
          ))}
        </div>
      </div>
      {rewardType === "fixed" ? (
        <label className="block">
          <span className="label">Bonus amount (USD)</span>
          <input type="number" name="amount" min="0" step="0.01" defaultValue={initial?.amount ?? 10} className="input font-mono" />
        </label>
      ) : (
        <label className="block">
          <span className="label">Bonus percentage (%)</span>
          <input type="number" name="percentage" min="0" max="100" step="0.01" defaultValue={initial?.percentage ?? 5} className="input font-mono" />
        </label>
      )}
      <input type="hidden" name="reward_type" value={rewardType} />
      <label className="block">
        <span className="label">Description</span>
        <textarea name="description" rows={2} defaultValue={initial?.description || ""} className="input" placeholder="Shown on the user's reward card" />
      </label>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" name="status" defaultChecked={initial ? initial.status : true} className="h-4 w-4 accent-brand" />
        Active
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : initial ? "Update bonus" : "Create bonus"}
        </button>
        {onDone && <button type="button" onClick={onDone} className="btn-ghost px-4 py-2.5 text-xs">Cancel</button>}
        {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
