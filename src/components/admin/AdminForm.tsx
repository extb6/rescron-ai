"use client";

import { useActionState } from "react";
import { Check, Loader2, Save, X } from "lucide-react";

export type AdminFormState = { error?: string; success?: string };

/**
 * Shared client wrapper for admin server actions that follow the
 * `(prevState, formData) => { error?, success? }` contract.
 */
export function AdminForm({
  action,
  children,
  submitLabel = "Save changes",
  className = "space-y-5",
  compact = false,
}: {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button type="submit" disabled={pending} className={compact ? "btn-primary px-3.5 py-2 text-xs" : "btn-primary px-5 py-2.5 text-sm"}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Saving…" : submitLabel}
        </button>
        {state.error && (
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-red">
            <X className="h-3.5 w-3.5" /> {state.error}
          </span>
        )}
        {state.success && (
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime">
            <Check className="h-3.5 w-3.5" /> {state.success}
          </span>
        )}
      </div>
    </form>
  );
}

export function CheckRow({
  name,
  label,
  hint,
  checked,
}: {
  name: string;
  label: string;
  hint?: string;
  checked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/25 px-4 py-3 transition hover:border-brand/30">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-0.5 h-4 w-4 shrink-0 accent-[#3b8cff]" />
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        {hint && <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}
