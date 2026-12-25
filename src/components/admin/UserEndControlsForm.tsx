"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { saveControlsAction, type ActionState } from "@/app/actions/admin";
import type { PlatformControls } from "@/lib/controls";

const TOGGLES: { key: keyof PlatformControls; label: string; hint: string }[] = [
  { key: "maintenance_mode", label: "Maintenance mode", hint: "Shows a top banner and blocks registrations and trading." },
  { key: "signup_enabled", label: "Allow new registrations", hint: "Disable to pause new account creation." },
  { key: "trading_enabled", label: "Trading terminal", hint: "Allow opening new positions across all asset classes." },
  { key: "deposits_enabled", label: "Deposits", hint: "Allow users to submit new deposit requests." },
  { key: "withdrawals_enabled", label: "Withdrawals", hint: "Allow users to submit withdrawal requests." },
  { key: "bots_enabled", label: "SpotGride Bots", hint: "Allow users to activate SpotGride Bots." },
  { key: "plans_enabled", label: "Feature plans", hint: "Allow users to activate plans on all feature pages." },
  { key: "transfers_enabled", label: "Internal transfers", hint: "Allow user-to-user balance transfers." },
  { key: "referrals_enabled", label: "Referrals", hint: "Show referral rewards and invite links." },
];

export function UserEndControlsForm({ controls }: { controls: PlatformControls }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveControlsAction, {});

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {TOGGLES.map((t) => {
          const checked = Boolean(controls[t.key]);
          return (
            <label key={t.key} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 transition hover:border-brand/30">
              <span>
                <span className="block text-sm font-medium text-white">{t.label}</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">{t.hint}</span>
              </span>
              <span className="relative inline-flex shrink-0">
                <input type="checkbox" name={t.key} value="on" defaultChecked={checked} className="peer sr-only" />
                <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-brand" />
                <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
              </span>
            </label>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="label">Announcement banner</span>
          <input name="announcement" defaultValue={controls.announcement} maxLength={300} placeholder="Displayed under the sticky navbar on every user dashboard page" className="input" />
        </label>
        <label className="block">
          <span className="label">Support email</span>
          <input name="support_email" defaultValue={controls.support_email} placeholder="support@vornexchain.pro" className="input" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-sm">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Saving…" : "Apply user-end controls"}
        </button>
        {state.error && <span className="inline-flex items-center gap-1.5 text-xs text-neon-red"><AlertCircle className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime"><CheckCircle2 className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
