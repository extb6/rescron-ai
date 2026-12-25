"use client";

import { useActionState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { saveLoyaltyTaskAction, type ActionState } from "@/app/actions/admin";
import { TASK_TYPE_OPTIONS } from "@/lib/loyalty-types";

export type LoyaltyTaskValues = {
  id: number;
  level: number;
  title: string;
  description: string;
  task_type: string;
  target_value: number;
  status: boolean;
  sort: number;
};

export function LoyaltyTaskForm({
  levels,
  initial,
  onDone,
}: {
  levels: { level: number; name: string }[];
  initial?: LoyaltyTaskValues;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveLoyaltyTaskAction, {});
  const levelNumbers = Array.from(new Set([...levels.map((l) => l.level), 1, 2, 3, 4, 5])).sort((a, b) => a - b);

  return (
    <form action={formAction} className="space-y-4">
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Unlocks level</span>
          <select name="level" defaultValue={String(initial?.level ?? levelNumbers[0] ?? 1)} className="input">
            {levelNumbers.map((n) => {
              const name = levels.find((l) => l.level === n)?.name;
              return (
                <option key={n} value={n}>
                  Level {n}{name ? ` — ${name}` : ""}
                </option>
              );
            })}
          </select>
        </label>
        <label className="block">
          <span className="label">Sort order</span>
          <input name="sort" type="number" min="0" defaultValue={initial?.sort ?? 0} className="input font-mono" />
        </label>
      </div>
      <label className="block">
        <span className="label">Mission title</span>
        <input name="title" required maxLength={80} defaultValue={initial?.title || ""} placeholder="e.g. Triple Threat" className="input" />
      </label>
      <label className="block">
        <span className="label">Short description</span>
        <input name="description" maxLength={240} defaultValue={initial?.description || ""} placeholder="What the user needs to do" className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Task type</span>
          <select name="task_type" defaultValue={initial?.task_type || "trade_count"} className="input">
            {TASK_TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Target value</span>
          <input name="target_value" type="number" min="0.01" step="0.01" required defaultValue={initial?.target_value ?? 1} className="input font-mono" />
        </label>
      </div>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" name="status" defaultChecked={initial ? initial.status : true} className="h-4 w-4 accent-brand" />
        Active mission
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : initial ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : initial ? "Update mission" : "Create mission"}
        </button>
        {onDone && <button type="button" onClick={onDone} className="btn-ghost px-4 py-2.5 text-xs">Cancel</button>}
        {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
