"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Send, Upload } from "lucide-react";
import { submitRecoveryFeeAction, submitRecoveryRequestAction, type ActionState } from "@/app/actions/recovery";
import { SubmitButton } from "@/components/app/SubmitButton";
import { CopyButton } from "@/components/app/CopyButton";

export function RecoveryRequestForm({ intro, feeNote }: { intro?: string; feeNote?: string }) {
  const router = useRouter();
  const [state, action] = useActionState<ActionState, FormData>(submitRecoveryRequestAction, {});

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  return (
    <form action={action} className="space-y-4">
      {intro && <p className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-400">{intro}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Where did the loss occur?</span>
          <select name="source" className="input" defaultValue="external">
            <option value="external" className="bg-ink-900">External project or scheme</option>
            <option value="internal" className="bg-ink-900">VornexChain platform (internal)</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Project / scheme name</span>
          <input name="project_name" className="input" placeholder="e.g. Acme Yield Fund" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Amount lost (USD)</span>
          <input name="amount" type="number" min="1" step="0.01" required className="input font-mono" placeholder="5000" />
        </label>
        <label className="block">
          <span className="label">Date of loss</span>
          <input name="loss_date" type="date" required className="input" />
        </label>
      </div>
      <label className="block">
        <span className="label">What happened?</span>
        <textarea
          name="description"
          required
          minLength={20}
          rows={5}
          className="input min-h-[120px] py-3 leading-relaxed"
          placeholder="Describe how the funds were lost, the wallet addresses or transaction hashes involved, and any communication with the other party."
        />
      </label>
      <label className="block">
        <span className="label">Evidence link (optional)</span>
        <input name="evidence" className="input" placeholder="Link to screenshots, transaction explorer or chat logs" />
      </label>
      {feeNote && (
        <p className="rounded-xl border border-neon-amber/25 bg-neon-amber/[0.06] px-4 py-3 text-[11px] leading-relaxed text-neon-amber">{feeNote}</p>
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
      <SubmitButton className="btn-primary px-5 py-2.5 text-sm" pendingText="Submitting…">
        <Upload className="h-4 w-4" /> Submit recovery request
      </SubmitButton>
    </form>
  );
}

export function RecoveryFeeForm({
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
  const [state, action] = useActionState<ActionState, FormData>(submitRecoveryFeeAction, {});

  useEffect(() => {
    if (state.success) router.refresh();
  }, [state.success, router]);

  return (
    <div className="rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.05] p-5">
      <h3 className="text-sm font-semibold text-white">Pay the data-mining fee</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        Send exactly <span className="font-mono font-semibold text-neon-amber">${feeAmount.toFixed(2)}</span> worth of
        funds to the address below, then submit your transaction hash or payment reference. Cloud data mining starts as
        soon as our team confirms the payment.
      </p>

      <div className="mt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Payment wallet · {network || "USDT TRC20"}</p>
            <p className="truncate font-mono text-xs text-white">{wallet || "Contact support for payment details"}</p>
          </div>
          {wallet && <CopyButton value={wallet} label="Copy address" />}
        </div>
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
