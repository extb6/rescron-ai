"use client";

import { useActionState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { saveReferralLevelAction, type ActionState } from "@/app/actions/admin";

export type ReferralLevelValues = {
  id: number;
  level: number;
  name: string;
  min_referrals: number;
  bonus_amount: number;
  bonus_name: string;
  description: string;
  status: boolean;
};

export function ReferralLevelForm({
  initial,
  onDone,
}: {
  initial?: ReferralLevelValues;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveReferralLevelAction, {});
  return (
    <form action={formAction} className="space-y-4">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Level number</span>
          <input type="number" name="level" min="1" required defaultValue={initial?.level ?? 1} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Level name</span>
          <input name="name" required defaultValue={initial?.name || ""} placeholder="e.g. Ambassador" className="input" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Minimum referrals</span>
          <input type="number" name="min_referrals" min="1" required defaultValue={initial?.min_referrals ?? 1} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Level bonus (USD)</span>
          <input type="number" name="bonus_amount" min="0" step="0.01" defaultValue={initial?.bonus_amount ?? 10} className="input font-mono" />
        </label>
      </div>
      <label className="block">
        <span className="label">Loyalty bonus name</span>
        <input name="bonus_name" defaultValue={initial?.bonus_name || ""} maxLength={60} className="input" placeholder="e.g. Momentum Surge Bonus" />
        <span className="mt-1.5 block text-[11px] text-slate-500">
          Catchy reward name shown to users when they unlock this level by activating a plan, completing missions or growing referrals.
        </span>
      </label>
      <label className="block">
        <span className="label">Description</span>
        <input name="description" defaultValue={initial?.description || ""} className="input" placeholder="What this level represents" />
      </label>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" name="status" defaultChecked={initial ? initial.status : true} className="h-4 w-4 accent-brand" />
        Active
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : initial ? "Update level" : "Create level"}
        </button>
        {onDone && <button type="button" onClick={onDone} className="btn-ghost px-4 py-2.5 text-xs">Cancel</button>}
        {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
