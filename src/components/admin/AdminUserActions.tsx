"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Bell, Check, Coins, Loader2, PauseCircle, PlayCircle, X } from "lucide-react";
import {
  adjustUserBalanceAction,
  setUserKycAction,
  setUserStatusAction,
  type ActionState,
} from "@/app/actions/admin";

type RowUser = {
  id: number;
  name: string;
  username: string;
  email: string;
  balance: number;
  kyc_status: string;
  status: string;
};

export function AdminUserActions({ user, isSelf }: { user: RowUser; isSelf: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(adjustUserBalanceAction, {});

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 text-[11px] font-semibold text-brand-bright transition hover:bg-brand/20"
        >
          <Coins className="h-3 w-3" /> Balance
        </button>
        <Link
          href={`/admin/notifications?user_id=${user.id}`}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:text-white"
        >
          <Bell className="h-3 w-3" /> Notify
        </Link>
        {!isSelf && (
          <form action={setUserStatusAction}>
            <input type="hidden" name="id" value={user.id} />
            <button
              type="submit"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                user.status === "suspended"
                  ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime hover:bg-neon-lime/20"
                  : "border-neon-red/30 bg-neon-red/10 text-neon-red hover:bg-neon-red/20"
              }`}
            >
              {user.status === "suspended" ? <PlayCircle className="h-3 w-3" /> : <PauseCircle className="h-3 w-3" />}
              {user.status === "suspended" ? "Activate" : "Suspend"}
            </button>
          </form>
        )}
        {user.kyc_status !== "verified" && (
          <form action={setUserKycAction}>
            <input type="hidden" name="id" value={user.id} />
            <input type="hidden" name="status" value="verified" />
            <button type="submit" title="Approve KYC" className="inline-flex items-center gap-1 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-2.5 py-1.5 text-[11px] font-semibold text-neon-lime hover:bg-neon-lime/20">
              <Check className="h-3 w-3" /> KYC
            </button>
          </form>
        )}
      </div>

      {open && (
        <form action={action} className="rounded-xl border border-brand/20 bg-brand/[0.06] p-3">
          <input type="hidden" name="user_id" value={user.id} />
          <div className="grid gap-2 sm:grid-cols-[100px_1fr_1fr]">
            <select name="direction" className="input py-2 text-xs">
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
            </select>
            <input name="amount" type="number" step="0.01" min="0.01" required placeholder="Amount USD" className="input py-2 text-xs" />
            <input name="note" placeholder="Review note (shown to user, e.g. Deposit or Credited)" className="input py-2 text-xs" />
          </div>
          <p className="mt-2 text-[10px] text-slate-500">This review text is used verbatim as the user&apos;s transaction description.</p>
          <div className="mt-2 flex items-center gap-2">
            <button type="submit" disabled={pending} className="btn-primary px-3 py-1.5 text-[11px]">
              {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />} Apply
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-3 py-1.5 text-[11px]">
              <X className="h-3 w-3" /> Cancel
            </button>
            {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
            {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
