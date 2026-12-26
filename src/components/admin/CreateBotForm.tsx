"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { createBotAction, type ActionState } from "@/app/actions/admin";
import { SubmitButton } from "@/components/app/SubmitButton";

export function CreateBotForm() {
  const [state, action] = useActionState<ActionState, FormData>(createBotAction, {});
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="bot-name">Bot name</label>
          <input id="bot-name" name="name" required className="input" placeholder="VornexChain Quantum" />
        </div>
        <div>
          <label className="label" htmlFor="bot-color">Accent</label>
          <select id="bot-color" name="color" className="input" defaultValue="cyan">
            <option value="cyan" className="bg-ink-900">Cyan</option>
            <option value="violet" className="bg-ink-900">Violet</option>
            <option value="amber" className="bg-ink-900">Amber</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="bot-tagline">Tagline</label>
        <input id="bot-tagline" name="tagline" required className="input" placeholder="Short description of the strategy" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="bot-dmin">Daily min %</label>
          <input id="bot-dmin" name="daily_min" type="number" step="0.1" required className="input font-mono" defaultValue={1.5} />
        </div>
        <div>
          <label className="label" htmlFor="bot-dmax">Daily max %</label>
          <input id="bot-dmax" name="daily_max" type="number" step="0.1" required className="input font-mono" defaultValue={3.5} />
        </div>
        <div>
          <label className="label" htmlFor="bot-min">Min capital</label>
          <input id="bot-min" name="min" type="number" required className="input font-mono" defaultValue={100} />
        </div>
        <div>
          <label className="label" htmlFor="bot-max">Max capital</label>
          <input id="bot-max" name="max" type="number" required className="input font-mono" defaultValue={5000} />
        </div>
      </div>
      <div className="sm:w-1/2">
        <label className="label" htmlFor="bot-duration">Duration (days)</label>
        <input id="bot-duration" name="duration" type="number" min={1} required className="input font-mono" defaultValue={14} />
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
      <SubmitButton className="btn-primary" pendingText="Creating...">
        <Plus className="h-4 w-4" /> Create bot
      </SubmitButton>
    </form>
  );
}
