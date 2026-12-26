"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  KeyRound,
  Monitor,
  Palette,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  XCircle,
} from "lucide-react";
import { saveUserPrefsAction, type ActionState } from "@/app/actions/notifications";
import { KycForm, PasswordForm, ProfileForm, ResendVerificationButton } from "@/components/app/ProfileForms";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";
import { AvatarUpload } from "@/components/app/AvatarUpload";
import type { UserPrefs } from "@/lib/prefs";

const TABS = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "preferences", label: "Trading preferences", icon: SlidersHorizontal },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "kyc", label: "KYC verification", icon: KeyRound },
] as const;

export type KycSubmissionRow = {
  id: number;
  full_name: string;
  country: string;
  document_type: string;
  document_number: string;
  status: string;
  reason: string;
  created_at: string;
  reviewed_at: string | null;
};

export type SettingsUser = {
  name: string;
  username: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  whatsapp?: string | null;
  telegram?: string | null;
  zangi?: string | null;
  email_verified?: boolean | null;
  kyc_status: string;
  created_at: string;
  ambassador_status?: string | null;
  avatar_url?: string | null;
};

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

function kycBadge(status: string) {
  if (status === "verified") return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
  if (status === "pending") return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
  if (status === "rejected") return "border-neon-red/30 bg-neon-red/10 text-neon-red";
  return "border-white/10 bg-white/5 text-slate-300";
}

function kycLabel(status: string) {
  if (status === "verified") return "Verified";
  if (status === "pending") return "Pending review";
  if (status === "rejected") return "Declined";
  return "Not submitted";
}

export function SettingsPanel({
  tab,
  prefs,
  user,
  submissions = [],
  kycInstructions = "",
}: {
  tab: string;
  prefs: UserPrefs;
  user: SettingsUser;
  submissions?: KycSubmissionRow[];
  kycInstructions?: string;
}) {
  const active = TABS.some((t) => t.id === tab) ? tab : "profile";
  const activeTab = TABS.find((t) => t.id === active) ?? TABS[0];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Section switcher — popup menu instead of a sliding tab strip */}
      <div ref={menuRef} className="relative w-full sm:max-w-xs">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
            menuOpen ? "border-brand/50 bg-brand/10" : "border-white/10 bg-white/[0.04] hover:border-brand/40"
          }`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand-bright">
              <activeTab.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Settings section
              </span>
              <span className="block truncate text-sm font-semibold text-white">{activeTab.label}</span>
            </span>
          </span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${menuOpen ? "rotate-180 text-brand-bright" : ""}`} />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute left-0 top-full z-30 mt-2 w-full min-w-[250px] overflow-hidden rounded-2xl border border-white/10 bg-ink-900 p-1.5 shadow-panel"
          >
            {TABS.map((t) => {
              const on = active === t.id;
              return (
                <Link
                  key={t.id}
                  role="menuitem"
                  href={`/app/settings?tab=${t.id}`}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    on
                      ? "bg-gradient-to-r from-brand/25 to-brand/[0.04] text-white shadow-[inset_0_0_0_1px_rgba(91,168,255,0.25)]"
                      : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <t.icon className={`h-4 w-4 ${on ? "text-brand-bright" : "text-slate-500"}`} />
                  <span className="flex-1">{t.label}</span>
                  {on && <Check className="h-3.5 w-3.5 text-brand-bright" />}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {active === "profile" && (
        <section className="neon-card max-w-3xl">
          <div className="mb-5">
            <AvatarUpload avatar={user.avatar_url || ""} name={user.name} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Personal information</h2>
              <p className="mt-1 text-xs text-slate-500">Member since {new Date(user.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</p>
            </div>
            <ResendVerificationButton verified={Boolean(user.email_verified)} />
          </div>
          <div className="mt-5">
            <ProfileForm
              name={user.name}
              username={user.username}
              email={user.email}
              phone={user.phone ?? ""}
              country={user.country ?? ""}
              whatsapp={user.whatsapp ?? ""}
              telegram={user.telegram ?? ""}
              zangi={user.zangi ?? ""}
            />
          </div>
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
              <li className="flex items-start gap-2"><ShieldCheck className={`mt-0.5 h-4 w-4 ${user.kyc_status === "verified" ? "text-neon-lime" : "text-neon-amber"}`} /> Identity verification: <span className="uppercase text-slate-200">{kycLabel(user.kyc_status)}</span>.</li>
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
              <Toggle name="notify_bots" label="SpotGride Bot payouts" hint="Bot profit credits and cycle completions" checked={prefs.notify_bots !== "false"} />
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
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="neon-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Monitor className="h-4 w-4 text-brand-bright" /> Theme
            </h2>
            <p className="mt-1 text-xs text-slate-500">Choose dark, light or follow your device setting. Applies across the public site and dashboard.</p>
            <div className="mt-5">
              <ThemeSwitcher variant="full" />
            </div>
          </section>
          <section className="neon-card">
            <h2 className="text-sm font-semibold text-white">Dashboard density</h2>
            <p className="mt-1 text-xs text-slate-500">Tune spacing to match your screen and workflow.</p>
            <div className="mt-5">
              <PrefsForm prefs={prefs}>
                <Toggle name="compact_view" label="Compact dashboard" hint="Tighter card spacing and slightly smaller text across user pages" checked={prefs.compact_view === "true"} />
              </PrefsForm>
            </div>
          </section>
        </div>
      )}

      {active === "kyc" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <section className="neon-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <BadgeCheck className="h-4 w-4 text-brand-bright" /> Identity verification (KYC)
                </h2>
                <p className="mt-1 text-xs text-slate-500">Required for certain features and the Ambassador programme.</p>
              </div>
              <span className={`badge ${kycBadge(user.kyc_status)}`}>{kycLabel(user.kyc_status)}</span>
            </div>

            {kycInstructions && (
              <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-slate-400">{kycInstructions}</p>
            )}

            {user.kyc_status === "verified" ? (
              <div className="mt-5 rounded-xl border border-neon-lime/25 bg-neon-lime/[0.06] px-4 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-neon-lime"><CheckCircle2 className="h-4 w-4" /> Your identity is verified</p>
                <p className="mt-1 text-xs text-slate-400">All KYC-gated features are unlocked on your account.</p>
              </div>
            ) : user.kyc_status === "pending" ? (
              <div className="mt-5 rounded-xl border border-neon-amber/25 bg-neon-amber/[0.06] px-4 py-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-neon-amber"><Clock className="h-4 w-4" /> Documents under review</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Our verification team is reviewing your submission. You&apos;ll receive a notification and email as soon as a decision is made.
                </p>
              </div>
            ) : (
              <div className="mt-5 max-w-xl">
                {user.kyc_status === "rejected" && (
                  <p className="mb-4 flex items-start gap-2 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-xs text-neon-red">
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your previous submission was declined. You can submit updated documents below.
                  </p>
                )}
                <KycForm defaultCountry={user.country ?? ""} defaultPhone={user.phone ?? ""} />
              </div>
            )}
          </section>

          <section className="neon-card">
            <h2 className="text-sm font-semibold text-white">Submission history</h2>
            {submissions.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">No KYC submissions yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {submissions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">{s.document_type.replace(/_/g, " ")} · {s.document_number}</p>
                      <span className={`badge ${kycBadge(s.status)}`}>{kycLabel(s.status)}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {s.full_name} · {s.country} · {new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
                    </p>
                    {s.reason && <p className="mt-2 text-[11px] leading-relaxed text-neon-red">Reviewer note: {s.reason}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
