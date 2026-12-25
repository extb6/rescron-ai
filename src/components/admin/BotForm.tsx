"use client";

import { useActionState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { createBotAction, updateBotAction, type ActionState } from "@/app/actions/admin";
import { ImageUpload } from "./ImageUpload";

export type BotValues = {
  id: number;
  name: string;
  tagline: string;
  daily_min: number;
  daily_max: number;
  min: number;
  max: number;
  duration: number;
  color: string;
  logo: string;
  unlock_level: number;
};

export function BotForm({
  levels,
  initial,
  onDone,
}: {
  levels: { level: number; name: string }[];
  initial?: BotValues;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    initial ? updateBotAction : createBotAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Bot name</span>
          <input name="name" required defaultValue={initial?.name || ""} className="input" placeholder="e.g. Vornex Nova" />
        </label>
        <label className="block">
          <span className="label">Accent color</span>
          <select name="color" defaultValue={initial?.color || "violet"} className="input">
            <option value="cyan">Cyan</option>
            <option value="violet">Violet</option>
            <option value="amber">Amber</option>
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">Tagline</span>
        <input name="tagline" required defaultValue={initial?.tagline || ""} className="input" placeholder="Strategy description" />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="label">Daily min (%)</span>
          <input type="number" name="daily_min" step="0.01" min="0" defaultValue={initial?.daily_min ?? 1.5} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Daily max (%)</span>
          <input type="number" name="daily_max" step="0.01" min="0" defaultValue={initial?.daily_max ?? 3.2} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Cycle (days)</span>
          <input type="number" name="duration" min="1" defaultValue={initial?.duration ?? 7} className="input font-mono" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Minimum capital</span>
          <input type="number" name="min" min="1" defaultValue={initial?.min ?? 100} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Maximum capital</span>
          <input type="number" name="max" min="1" defaultValue={initial?.max ?? 999} className="input font-mono" />
        </label>
      </div>
      <label className="block">
        <span className="label">Automatically unlocks loyalty level</span>
        <select name="unlock_level" defaultValue={String(initial?.unlock_level ?? 0)} className="input">
          <option value="0">No level unlock</option>
          {levels.map((l) => (
            <option key={l.level} value={l.level}>Level {l.level} — {l.name}</option>
          ))}
        </select>
        <span className="mt-1.5 block text-[11px] text-slate-500">
          Portfolios are open to everyone. Activating this one grants the selected loyalty level and its bonus.
        </span>
      </label>
      <ImageUpload name="logo" value={initial?.logo || ""} label="Bot icon / image" />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : initial ? "Update bot" : "Create bot"}
        </button>
        {onDone && <button type="button" onClick={onDone} className="btn-ghost px-4 py-2.5 text-xs">Cancel</button>}
        {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
