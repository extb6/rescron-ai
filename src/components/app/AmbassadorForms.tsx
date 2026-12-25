"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Crown, Send } from "lucide-react";
import {
  submitAmbassadorFeeAction,
  submitAmbassadorRequestAction,
  type ActionState,
} from "@/app/actions/ambassador";
import { SubmitButton } from "@/components/app/SubmitButton";
import { CopyButton } from "@/components/app/CopyButton";

export function AmbassadorApplyForm({ fee, minLevel, requirements }: { fee: number; minLevel: number; requirements?: string }) {
  const router = useRouter();
  const [state, action] = useActionState<ActionState, FormData>(submitAmbassadorRequestAction, {});

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  return (
    <form action={action} className="space-y-4">
      <div className="rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-200">
        <p className="font-semibold text-amber-100">Submission fee: ${fee.toFixed(2)}</p>
        <p className="mt-1">
          After starting your application you will pay the one-time submission fee and submit the payment reference. Our
          team reviews every application — approved accounts are upgraded to Ambassador automatically.
        </p>
        {requirements && <p className="mt-2 whitespace-pre-line text-amber-200/80">{requirements}</p>}
      </div>
      <label className="block">
        <span className="label">Why do you want to become an Ambassador?</span>
        <textarea
          name="note"
          rows={4}
          className="input min-h-[110px] py-3 leading-relaxed"
          placeholder="Tell us about your audience, community channels and how you plan to represent the brand."
        />
      </label>
      {minLevel > 0 && (
        <p className="text-[11px] text-slate-500">Recommended loyalty level: {minLevel}+ · Your KYC must be verified.</p>
      )}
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
      <SubmitButton className="btn-primary px-5 py-2.5 text-sm" pendingText="Starting application…">
        <Crown className="h-4 w-4" /> Start Ambassador application
      </SubmitButton>
    </form>
  );
}

export function AmbassadorFeeForm({
  id,
  feeAmount,
  wallet,
  network,
}: {
  id: number;
  feeAmount: number;
  wallet: string;
  network: string;
}) {
  const router = useRouter();
  const [state, action] = useActionState<ActionState, FormData>(submitAmbassadorFeeAction, {});

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  return (
    <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.05] p-5">
      <h3 className="text-sm font-semibold text-white">Pay the Ambassador submission fee</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        Send exactly <span className="font-mono font-semibold text-amber-300">${feeAmount.toFixed(2)}</span> to the wallet
        below, then submit the transaction hash or payment reference.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Payment wallet · {network || "USDT TRC20"}</p>
          <p className="truncate font-mono text-xs text-white">{wallet || "Contact support for payment details"}</p>
        </div>
        {wallet && <CopyButton value={wallet} label="Copy address" />}
      </div>
      <form action={action} className="mt-4 space-y-3">
        <input type="hidden" name="id" value={id} />
        <label className="block">
          <span className="label">Transaction hash / payment reference</span>
          <input name="payment_ref" required minLength={4} className="input font-mono" placeholder="0x… or TXID" />
        </label>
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
        <SubmitButton className="btn-primary px-5 py-2.5 text-sm" pendingText="Submitting…">
          <Send className="h-4 w-4" /> Submit payment reference
        </SubmitButton>
      </form>
    </div>
  );
}
