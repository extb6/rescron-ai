"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, Bell, CheckCircle2, KeyRound, Monitor, Save, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import { saveUserPrefsAction, type ActionState } from "@/app/actions/notifications";
import { ProfileForm, PasswordForm, KycForm } from "@/components/app/ProfileForms";
import type { UserPrefs } from "@/lib/prefs";

const TABS = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "preferences", label: "Trading preferences", icon: SlidersHorizontal },
  { id: "appearance", label: "Appearance", icon: Monitor },
  { id: "kyc", label: "KYC verification", icon: KeyRound },
] as const;

function Toggle({ name, label, hint, checked }: { name: string; label: string; hint: string; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/25 px-4 py-3.5 transition hover:border-brand/30">
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" name={name} value="true" defaultChecked={checked} className="peer sr-only" />
        <input type="hidden" name={name} value="false" />
        <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-brand" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

function PrefsForm({ prefs, children }: { prefs: UserPrefs; children: React.ReactNode }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveUserPrefsAction, {});
  return (
    <form action={action} className="space-y-4">
      {children}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-sm">
          <Save className="h-4 w-4" /> {pending ? "Saving…" : "Save preferences"}
        </button>
        {state.error && <span className="inline-flex items-center gap-1.5 text-xs text-neon-red"><AlertCircle className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime"><CheckCircle2 className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}

export function SettingsPanel({
  tab,
  prefs,
  user,
}: {
  tab: string;
  prefs: UserPrefs;
  user: { name: string; username: string; email: string; kyc_status: string; created_at: string };
}) {
  const active = TABS.some((t) => t.id === tab) ? tab : "profile";

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Settings</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Account settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Control your profile, security, alerts, trading defaults and verification from one place.
        </p>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-white/[0.07] pb-2">
        {TABS.map((t) => {
          const on = active === t.id;
          return (
            <Link
              key={t.id}
              href={`/app/settings?tab=${t.id}`}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                on
                  ? "bg-brand/20 text-brand-bright shadow-[inset_0_0_0_1px_rgba(91,168,255,0.3)]"
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </Link>
          );
        })}
      </div>

      {active === "profile" && (
        <section className="neon-card max-w-3xl">
          <h2 className="text-sm font-semibold text-white">Personal information</h2>
          <p className="mt-1 text-xs text-slate-500">Member since {new Date(user.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
          <div className="mt-5"><ProfileForm name={user.name} username={user.username} email={user.email} /></div>
        </section>
      )}

      {active === "security" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="neon-card">
            <h2 className="text-sm font-semibold text-white">Change password</h2>
            <p className="mt-1 text-xs text-slate-500">Use a strong password of at least 8 characters.</p>
            <div className="mt-5"><PasswordForm /></div>
          </section>
          <section className="neon-card">
            <h2 className="text-sm font-semibold text-white">Security checklist</h2>
            <ul className="mt-4 space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 text-neon-lime" /> Sessions are protected with signed HTTP-only cookies and expire after 7 days.</li>
              <li className="flex items-start gap-2"><ShieldCheck className={`mt-0.5 h-4 w-4 ${user.kyc_status === "verified" ? "text-neon-lime" : "text-neon-amber"}`} /> Identity verification: <span className="uppercase text-slate-200">{user.kyc_status}</span>.</li>
              <li className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 text-neon-lime" /> Every password change and account suspension triggers a notification.</li>
            </ul>
          </section>
        </div>
      )}

      {active === "notifications" && (
        <section className="neon-card max-w-3xl">
          <h2 className="text-sm font-semibold text-white">Notification preferences</h2>
          <p className="mt-1 text-xs text-slate-500">Choose which events appear in your notification bell. Critical security alerts are always shown.</p>
          <div className="mt-5">
            <PrefsForm prefs={prefs}>
              <Toggle name="notify_trades" label="Trade updates" hint="Order opened, closed and liquidation alerts" checked={prefs.notify_trades !== "false"} />
              <Toggle name="notify_wallet" label="Wallet & transfers" hint="Deposits, withdrawals, confirmations and incoming transfers" checked={prefs.notify_wallet !== "false"} />
              <Toggle name="notify_bots" label="AI portfolio payouts" hint="Daily profit credits and cycle completions" checked={prefs.notify_bots !== "false"} />
              <Toggle name="notify_security" label="Security alerts" hint="Password changes and account status changes" checked={prefs.notify_security !== "false"} />
              <Toggle name="notify_announcements" label="Announcements" hint="Platform news and broadcasts" checked={prefs.notify_announcements !== "false"} />
            </PrefsForm>
          </div>
        </section>
      )}

      {active === "preferences" && (
        <section className="neon-card max-w-3xl">
          <h2 className="text-sm font-semibold text-white">Trading &amp; display preferences</h2>
          <p className="mt-1 text-xs text-slate-500">Defaults applied to your trading terminal and risk confirmations.</p>
          <div className="mt-5">
            <PrefsForm prefs={prefs}>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="label">Display currency</span>
                  <select name="currency" defaultValue={prefs.currency || "USD"} className="input">
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="label">Timezone</span>
                  <select name="timezone" defaultValue={prefs.timezone || "UTC"} className="input">
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">New York</option>
                    <option value="Europe/London">London</option>
                    <option value="Asia/Singapore">Singapore</option>
                  </select>
                </label>
                <label className="block">
                  <span className="label">Default leverage</span>
                  <select name="trade_default_leverage" defaultValue={prefs.trade_default_leverage || "1"} className="input">
                    {[1, 2, 3, 5, 10].map((lev) => <option key={lev} value={lev}>{lev}x</option>)}
                  </select>
                </label>
              </div>
              <Toggle name="risk_warning" label="Show risk confirmation" hint="Display a leverage reminder before opening leveraged positions" checked={prefs.risk_warning !== "false"} />
            </PrefsForm>
          </div>
        </section>
      )}

      {active === "appearance" && (
        <section className="neon-card max-w-3xl">
          <h2 className="text-sm font-semibold text-white">Appearance</h2>
          <p className="mt-1 text-xs text-slate-500">Tune dashboard density to match your screen and workflow.</p>
          <div className="mt-5">
            <PrefsForm prefs={prefs}>
              <Toggle name="compact_view" label="Compact dashboard" hint="Tighter card spacing and slightly smaller text across user pages" checked={prefs.compact_view === "true"} />
            </PrefsForm>
          </div>
        </section>
      )}

      {active === "kyc" && (
        <section className="neon-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Identity verification (KYC)</h2>
              <p className="mt-1 text-xs text-slate-500">Optional for trading, recommended for higher withdrawal limits.</p>
            </div>
            <span className={`badge ${user.kyc_status === "verified" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : user.kyc_status === "pending" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-300"}`}>
              {user.kyc_status}
            </span>
          </div>
          <div className="mt-5 max-w-xl"><KycForm /></div>
        </section>
      )}
    </div>
  );
}
