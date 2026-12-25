"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Gift, Play } from "lucide-react";
import { activateBotAction, type ActionState } from "@/app/actions/bots";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";
import type { Bot } from "@/lib/types";

export function ActivateBotForm({ bot, balance }: { bot: Bot; balance: number }) {
  const [state, formAction] = useActionState<ActionState, FormData>(activateBotAction, {});
  const suggested = Math.min(bot.max, Math.max(bot.min, Math.round(balance * 0.25)));
  const unlockLevel = bot.unlock_level ?? 0;

  return (
    <form action={formAction} className="mt-5 space-y-3">
      {unlockLevel > 0 && (
        <p className="flex items-start gap-2 rounded-xl border border-neon-violet/25 bg-neon-violet/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-neon-violet">
          <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Activating unlocks loyalty level {unlockLevel} and its bonus reward automatically.
        </p>
      )}
      <input type="hidden" name="bot_id" value={bot.id} />
      <div>
        <label className="label" htmlFor={`capital-${bot.id}`}>Capital to allocate</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input
            id={`capital-${bot.id}`}
            name="capital"
            type="number"
            min={bot.min}
            max={bot.max}
            step="1"
            defaultValue={suggested}
            required
            className="input pl-8 font-mono"
          />
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-slate-500">
          Range: {money(bot.min)} – {money(bot.max)}
        </p>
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

      <SubmitButton className="btn-primary w-full" pendingText="Activating...">
        <Play className="h-4 w-4" /> Activate {bot.name}
      </SubmitButton>
    </form>
  );
}
