"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { reviewAmbassadorRequestAction, type ActionState } from "@/app/actions/ambassador";

export function AmbassadorReviewForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(reviewAmbassadorRequestAction, {});
  const [decision, setDecision] = useState<"approved" | "declined">("approved");

  return (
    <form action={action} className="mt-3 space-y-2.5 rounded-xl border border-white/10 bg-black/25 p-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="decision" value={decision} />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDecision("approved")}
          aria-pressed={decision === "approved"}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
            decision === "approved"
              ? "border-neon-lime/50 bg-neon-lime/15 text-neon-lime"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Check className="h-3 w-3" /> Approve &amp; upgrade account
        </button>
        <button
          type="button"
          onClick={() => setDecision("declined")}
          aria-pressed={decision === "declined"}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
            decision === "declined"
              ? "border-neon-red/50 bg-neon-red/15 text-neon-red"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <X className="h-3 w-3" /> Decline
        </button>
      </div>
      <textarea name="note" rows={2} placeholder="Note included in the decision email (optional)" className="input py-2 text-xs leading-relaxed" />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className={
            decision === "approved"
              ? "btn-primary px-3.5 py-2 text-xs"
              : "inline-flex items-center gap-1.5 rounded-lg border border-neon-red/40 bg-neon-red/15 px-3.5 py-2 text-xs font-semibold text-neon-red transition hover:bg-neon-red/25"
          }
        >
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {pending ? "Submitting…" : decision === "approved" ? "Approve application" : "Decline application"}
        </button>
        {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
        {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      </div>
    </form>
  );
}
