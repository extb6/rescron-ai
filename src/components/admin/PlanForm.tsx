"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { savePlanAction, type ActionState } from "@/app/actions/admin";
import { ImageUpload } from "./ImageUpload";

export type PlanValues = {
  id: number;
  feature_slug: string;
  name: string;
  tagline: string;
  description: string;
  amount_type: string;
  min_amount: number;
  max_amount: number;
  fixed_amount: number;
  duration: number;
  daily_min: number;
  daily_max: number;
  unlock_level: number;
  payout_frequency: string;
  icon: string;
  status: boolean;
};

export function PlanForm({
  features,
  levels,
  initial,
  onDone,
}: {
  features: { slug: string; name: string }[];
  levels: { level: number; name: string }[];
  initial?: PlanValues;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(savePlanAction, {});
  const [amountType, setAmountType] = useState(initial?.amount_type === "fixed" ? "fixed" : "range");

  return (
    <form action={formAction} className="space-y-4">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Feature</span>
          <select name="feature_slug" defaultValue={initial?.feature_slug || features[0]?.slug} className="input">
            {features.map((f) => (
              <option key={f.slug} value={f.slug}>{f.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Plan name</span>
          <input name="name" required defaultValue={initial?.name || ""} placeholder="e.g. Stocks Pro" className="input" />
        </label>
      </div>

      <label className="block">
        <span className="label">Tagline</span>
        <input name="tagline" defaultValue={initial?.tagline || ""} placeholder="Short highlight shown on the card" className="input" />
      </label>
      <label className="block">
        <span className="label">Description</span>
        <textarea name="description" rows={2} defaultValue={initial?.description || ""} className="input" placeholder="What this plan includes" />
      </label>

      <div>
        <span className="label">Amount model</span>
        <div className="grid grid-cols-2 gap-2">
          {(["range", "fixed"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setAmountType(t)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                amountType === t
                  ? "border-brand/50 bg-brand/15 text-brand-bright"
                  : "border-white/10 bg-black/30 text-slate-400 hover:text-white"
              }`}
            >
              {t === "range" ? "Minimum / Maximum" : "Fixed amount"}
            </button>
          ))}
        </div>
      </div>

      {amountType === "range" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Minimum amount (USD)</span>
            <input type="number" name="min_amount" min="1" step="0.01" defaultValue={initial?.min_amount ?? 100} className="input font-mono" />
          </label>
          <label className="block">
            <span className="label">Maximum amount (USD)</span>
            <input type="number" name="max_amount" min="1" step="0.01" defaultValue={initial?.max_amount ?? 999} className="input font-mono" />
          </label>
        </div>
      ) : (
        <label className="block">
          <span className="label">Fixed amount (USD)</span>
          <input type="number" name="fixed_amount" min="1" step="0.01" defaultValue={initial?.fixed_amount ?? 1500} className="input font-mono" />
          <span className="mt-1.5 block text-[11px] text-slate-500">Fixed plans display only this single amount to users.</span>
        </label>
      )}
      <input type="hidden" name="amount_type" value={amountType} />

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="label">Duration (days)</span>
          <input type="number" name="duration" min="1" defaultValue={initial?.duration ?? 30} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Daily return min (%)</span>
          <input type="number" name="daily_min" min="0" step="0.01" defaultValue={initial?.daily_min ?? 1.2} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Daily return max (%)</span>
          <input type="number" name="daily_max" min="0" step="0.01" defaultValue={initial?.daily_max ?? 2.4} className="input font-mono" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Profit payout frequency</span>
          <select name="payout_frequency" defaultValue={initial?.payout_frequency || "daily"} className="input">
            <option value="daily">Daily — paid every 24 hours</option>
            <option value="weekly">Weekly — paid every 7 days</option>
            <option value="monthly">Monthly — paid every 30 days</option>
          </select>
          <span className="mt-1.5 block text-[11px] text-slate-500">
            Profits accrue daily and are credited automatically on this schedule. Capital returns at cycle end.
          </span>
        </label>
        <label className="block">
          <span className="label">Automatically unlocks loyalty level</span>
          <select name="unlock_level" defaultValue={String(initial?.unlock_level ?? 0)} className="input">
            <option value="0">No level unlock</option>
            {levels.map((l) => (
              <option key={l.level} value={l.level}>Level {l.level} — {l.name}</option>
            ))}
          </select>
          <span className="mt-1.5 block text-[11px] text-slate-500">
            Plans are open to everyone — levels never lock plans. Activating this plan grants the selected level and its loyalty bonus.
          </span>
        </label>
      </div>

      <ImageUpload name="icon" value={initial?.icon || ""} label="Plan icon / image" />

      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" name="status" defaultChecked={initial ? initial.status : true} className="h-4 w-4 accent-brand" />
        Active (visible to users)
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : initial ? "Update plan" : "Create plan"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className="btn-ghost px-4 py-2.5 text-xs">
            Cancel
          </button>
        )}
        {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
