"use client";

import { useActionState, useState } from "react";
import { Check, Loader2, ShieldX } from "lucide-react";
import { reviewKycAction, type ActionState } from "@/app/actions/kyc";

export function KycReviewForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(reviewKycAction, {});
  const [decision, setDecision] = useState<"verified" | "rejected">("verified");

  return (
    <form action={action} className="mt-3 space-y-2.5 rounded-xl border border-white/10 bg-black/25 p-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="decision" value={decision} />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setDecision("verified")}
          aria-pressed={decision === "verified"}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
            decision === "verified"
              ? "border-neon-lime/50 bg-neon-lime/15 text-neon-lime"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <Check className="h-3 w-3" /> Approve
        </button>
        <button
          type="button"
          onClick={() => setDecision("rejected")}
          aria-pressed={decision === "rejected"}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
            decision === "rejected"
              ? "border-neon-red/50 bg-neon-red/15 text-neon-red"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
          }`}
        >
          <ShieldX className="h-3 w-3" /> Decline
        </button>
      </div>
      <textarea
        name="reason"
        rows={2}
        required={decision === "rejected"}
        placeholder={decision === "rejected" ? "Reason shown to the user (required)" : "Optional note for the user"}
        className="input py-2 text-xs leading-relaxed"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className={decision === "verified" ? "btn-primary px-3.5 py-2 text-xs" : "inline-flex items-center gap-1.5 rounded-lg border border-neon-red/40 bg-neon-red/15 px-3.5 py-2 text-xs font-semibold text-neon-red transition hover:bg-neon-red/25"}
        >
          {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {pending ? "Submitting…" : decision === "verified" ? "Approve KYC" : "Decline KYC"}
        </button>
        {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
        {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      </div>
    </form>
  );
}
