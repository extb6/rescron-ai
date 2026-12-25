"use client";

import { useActionState, useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Ban,
  Check,
  Copy,
  Crown,
  Eye,
  KeyRound,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Shield,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  adminChangeUserPasswordAction,
  adminCreateUserAction,
  adminDeleteUserAction,
  adminSendEmailAction,
  adminToggleUserEmailVerifiedAction,
  adminUpdateUserAction,
  getUserDetailAction,
  type ActionState,
  type AdminUserDetail,
} from "@/app/actions/users";
import { setAmbassadorStatusAction } from "@/app/actions/ambassador";
import { toggleTradingBlockedAction } from "@/app/actions/portfolio";
import { setUserStatusAction } from "@/app/actions/admin";
import { money, shortDate } from "@/lib/format";

function digitsOnly(value: string) {
  return value.replace(/[^\d]/g, "");
}

function whatsappHref(value: string) {
  const digits = digitsOnly(value);
  return digits.length >= 6 ? `https://wa.me/${digits}` : "";
}

function telegramHref(value: string) {
  const raw = value.trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, "");
  return handle ? `https://t.me/${handle}` : "";
}

function CopyChip({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-brand/40 hover:text-white"
      title={`Copy ${label}`}
    >
      {copied ? <Check className="h-3 w-3 text-neon-lime" /> : <Copy className="h-3 w-3" />}
      <span className="font-mono">{value}</span>
    </button>
  );
}

function ChatLinks({ detail }: { detail: AdminUserDetail }) {
  const wa = whatsappHref(detail.whatsapp);
  const tg = telegramHref(detail.telegram);
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Direct chat channels</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-2.5 py-1.5 text-[11px] font-semibold text-neon-lime transition hover:bg-neon-lime/20"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-600">
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp not provided
          </span>
        )}
        {tg ? (
          <a
            href={tg}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 text-[11px] font-semibold text-brand-bright transition hover:bg-brand/20"
          >
            <Send className="h-3.5 w-3.5" /> Telegram
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-600">
            <Send className="h-3.5 w-3.5" /> Telegram not provided
          </span>
        )}
        {detail.zangi ? (
          <CopyChip label="Zangi ID" value={detail.zangi} />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-600">
            <Phone className="h-3.5 w-3.5" /> Zangi not provided
          </span>
        )}
      </div>
      {(detail.whatsapp || detail.telegram || detail.zangi) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
          {detail.whatsapp && <span>WhatsApp: <span className="font-mono text-slate-400">{detail.whatsapp}</span></span>}
          {detail.telegram && <span>Telegram: <span className="font-mono text-slate-400">{detail.telegram}</span></span>}
          {detail.zangi && <span>Zangi: <span className="font-mono text-slate-400">{detail.zangi}</span></span>}
        </div>
      )}
    </div>
  );
}

function ProfileEditForm({ detail, onSaved }: { detail: AdminUserDetail; onSaved: () => void }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(adminUpdateUserAction, {});
  useEffect(() => {
    if (state.success) onSaved();
  }, [state.success, onSaved]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={detail.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Full name</span>
          <input name="name" required defaultValue={detail.name} className="input" />
        </label>
        <label className="block">
          <span className="label">Username</span>
          <input name="username" required defaultValue={detail.username} className="input font-mono" pattern="[a-z0-9_]{3,20}" title="3-20 characters: lowercase letters, numbers, underscore" />
        </label>
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" required defaultValue={detail.email} className="input" />
        </label>
        <label className="block">
          <span className="label">Phone</span>
          <input name="phone" defaultValue={detail.phone || ""} className="input" placeholder="+1 555 0100" />
        </label>
        <label className="block">
          <span className="label">Country</span>
          <input name="country" defaultValue={detail.country || ""} className="input" placeholder="United States" />
        </label>
        <label className="block">
          <span className="label">KYC status</span>
          <select name="kyc_status" defaultValue={detail.kyc_status || "none"} className="input">
            <option value="none">Not submitted</option>
            <option value="pending">Pending review</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Referral level</span>
          <input name="referral_level" type="number" min={0} max={10} defaultValue={detail.referral_level ?? 0} className="input" />
        </label>
        {detail.role === "admin" && (
          <label className="block">
            <span className="label">Admin role</span>
            <input name="admin_role" defaultValue={detail.admin_role || "admin"} className="input" placeholder="admin, support, finance…" />
          </label>
        )}
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 p-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Contact &amp; chat details</p>
        <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="label">WhatsApp</span>
            <input name="whatsapp" defaultValue={detail.whatsapp || ""} className="input" placeholder="+15550100" />
          </label>
          <label className="block">
            <span className="label">Telegram</span>
            <input name="telegram" defaultValue={detail.telegram || ""} className="input" placeholder="@username" />
          </label>
          <label className="block">
            <span className="label">Zangi</span>
            <input name="zangi" defaultValue={detail.zangi || ""} className="input" placeholder="Zangi ID or phone" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-4 py-2 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          {pending ? "Saving…" : "Save profile"}
        </button>
        {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
        {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      </div>
    </form>
  );
}

function PasswordForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(adminChangeUserPasswordAction, {});
  const [localError, setLocalError] = useState("");
  return (
    <form
      action={action}
      className="space-y-3"
      onSubmit={(e) => {
        const fd = new FormData(e.currentTarget);
        const pwd = String(fd.get("password") || "");
        const confirm = String(fd.get("confirm") || "");
        if (pwd !== confirm) {
          e.preventDefault();
          setLocalError("Passwords do not match.");
        } else {
          setLocalError("");
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label className="block">
        <span className="label">New password</span>
        <input name="password" type="password" required minLength={8} className="input" autoComplete="new-password" />
      </label>
      <label className="block">
        <span className="label">Confirm password</span>
        <input name="confirm" type="password" required minLength={8} className="input" autoComplete="new-password" />
      </label>
      <p className="text-[11px] text-slate-500">Minimum 8 characters. The user is notified by email and in-app.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-4 py-2 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
          {pending ? "Updating…" : "Change password"}
        </button>
        {(localError || state.error) && <span className="text-[11px] text-neon-red">{localError || state.error}</span>}
        {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      </div>
    </form>
  );
}

function EmailForm({ id, email }: { id: number; email: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(adminSendEmailAction, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-[11px] text-slate-500">
        Sends a direct email to <span className="font-mono text-slate-300">{email}</span> and stores an in-app notification.
      </p>
      <label className="block">
        <span className="label">Subject</span>
        <input name="subject" required maxLength={160} className="input" placeholder="Important update about your account" />
      </label>
      <label className="block">
        <span className="label">Message</span>
        <textarea name="message" required minLength={5} rows={5} className="input min-h-[120px]" placeholder="Write your message…" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-4 py-2 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
          {pending ? "Sending…" : "Send email"}
        </button>
        {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
        {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      </div>
    </form>
  );
}

function UserProfileModal({ userId, onClose }: { userId: number; onClose: () => void }) {
  const router = useRouter();
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"profile" | "password" | "email" | "actions">("profile");
  const [message, setMessage] = useState<{ error?: string; success?: string }>({});
  const [busy, startTransition] = useTransition();

  const load = useCallback(async () => {
    const d = await getUserDetailAction(userId);
    setDetail(d);
    setLoading(false);
  }, [userId]);

  const handleSaved = useCallback(() => {
    void load();
    router.refresh();
  }, [load, router]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getUserDetailAction(userId).then((d) => {
      if (!alive) return;
      setDetail(d);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function runVoid(fn: (fd: FormData) => Promise<void>, entries: Record<string, string>) {
    setMessage({});
    const fd = new FormData();
    for (const [k, v] of Object.entries(entries)) fd.set(k, v);
    startTransition(async () => {
      await fn(fd);
      await load();
      router.refresh();
    });
  }

  function handleDelete() {
    if (!detail) return;
    if (!window.confirm(`Delete ${detail.name} (@${detail.username})? This cannot be undone.`)) return;
    setMessage({});
    startTransition(async () => {
      const fd = new FormData();
      fd.set("id", String(detail.id));
      const res = await adminDeleteUserAction({}, fd);
      if (res.error) {
        setMessage({ error: res.error });
        return;
      }
      router.refresh();
      onClose();
    });
  }

  const tabs: { id: typeof tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile", icon: <Shield className="h-3.5 w-3.5" /> },
    { id: "password", label: "Password", icon: <KeyRound className="h-3.5 w-3.5" /> },
    { id: "email", label: "Direct email", icon: <Mail className="h-3.5 w-3.5" /> },
    { id: "actions", label: "Account controls", icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="User profile"
    >
      <div className="my-auto w-full max-w-3xl rounded-2xl border border-white/10 bg-[#0b1220] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="min-w-0">
            {loading && !detail ? (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading profile…
              </div>
            ) : detail ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-neon-violet text-sm font-bold text-white">
                    {(detail.name || detail.username || "?").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-white">{detail.name}</h2>
                    <p className="truncate font-mono text-[11px] text-slate-500">@{detail.username} · {detail.email}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={`badge ${detail.role === "admin" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-300"}`}>
                    {detail.role === "admin" ? `admin${detail.admin_role ? ` · ${detail.admin_role}` : ""}` : "user"}
                  </span>
                  <span className={`badge ${detail.status === "suspended" ? "border-neon-red/30 bg-neon-red/10 text-neon-red" : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"}`}>
                    {detail.status || "active"}
                  </span>
                  <span className={`badge ${detail.kyc_status === "verified" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : detail.kyc_status === "pending" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-400"}`}>
                    KYC {detail.kyc_status}
                  </span>
                  {detail.ambassador_status === "ambassador" && (
                    <span className="badge border-neon-amber/30 bg-neon-amber/10 text-neon-amber"><Crown className="h-3 w-3" /> Ambassador</span>
                  )}
                  {detail.trading_blocked && (
                    <span className="badge border-neon-red/30 bg-neon-red/10 text-neon-red"><Ban className="h-3 w-3" /> Trading blocked</span>
                  )}
                  {detail.email_verified && (
                    <span className="badge border-brand/30 bg-brand/10 text-brand-bright"><BadgeCheck className="h-3 w-3" /> Email verified</span>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-neon-red">User not found.</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {detail && (
          <div className="max-h-[calc(100vh-11rem)] space-y-4 overflow-y-auto px-5 py-4">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
              {[
                ["Deposits", money(detail.stats?.deposits || 0)],
                ["Withdrawals", money(detail.stats?.withdrawals || 0)],
                ["Plans", detail.stats?.plans ?? 0],
                ["Bots", detail.stats?.bots ?? 0],
                ["Trades", detail.stats?.trades ?? 0],
                ["Referrals", detail.stats?.referrals ?? 0],
                ["Recovery", detail.stats?.recovery ?? 0],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl border border-white/10 bg-black/25 px-3 py-2.5">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">{label}</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white num">{value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              <span>Balance: <span className="font-mono font-semibold text-neon-lime">{money(detail.balance)}</span></span>
              <span>Bonus: <span className="font-mono text-slate-300">{money(detail.bonus_balance || 0)}</span></span>
              <span>Referral code: <span className="font-mono text-slate-300">{detail.referral_code}</span></span>
              <span>Joined {shortDate(detail.created_at)}</span>
              {detail.ambassador_since && <span>Ambassador since {shortDate(detail.ambassador_since)}</span>}
            </div>

            <ChatLinks detail={detail} />

            <div className="flex flex-wrap gap-1.5 border-b border-white/[0.07] pb-2">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                    tab === t.id
                      ? "bg-brand/15 text-brand-bright"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {message.error && <p className="rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-[11px] text-neon-red">{message.error}</p>}
            {message.success && <p className="rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-[11px] text-neon-lime">{message.success}</p>}

            {tab === "profile" && (
              <ProfileEditForm key={detail.id} detail={detail} onSaved={handleSaved} />
            )}

            {tab === "password" && <PasswordForm id={detail.id} />}

            {tab === "email" && <EmailForm id={detail.id} email={detail.email} />}

            {tab === "actions" && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                    <p className="text-[11px] font-semibold text-white">Account access</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                      {detail.status === "suspended"
                        ? "This account is suspended. Reactivate to restore dashboard access."
                        : "Suspend this account to block sign-in and dashboard access."}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runVoid(setUserStatusAction, { id: String(detail.id) })}
                      className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition disabled:opacity-60 ${
                        detail.status === "suspended"
                          ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime hover:bg-neon-lime/20"
                          : "border-neon-red/30 bg-neon-red/10 text-neon-red hover:bg-neon-red/20"
                      }`}
                    >
                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : detail.status === "suspended" ? <Check className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                      {detail.status === "suspended" ? "Reactivate account" : "Suspend account"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                    <p className="text-[11px] font-semibold text-white">Trading access</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                      {detail.trading_blocked
                        ? "Trading is paused. Restore access so the user can open new portfolio trades."
                        : "Pause trading to prevent new portfolio trades without suspending the account."}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runVoid(toggleTradingBlockedAction, {
                          user_id: String(detail.id),
                          blocked: String(!detail.trading_blocked),
                        })
                      }
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-brand/40 hover:text-white disabled:opacity-60"
                    >
                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldAlert className="h-3 w-3" />}
                      {detail.trading_blocked ? "Restore trading" : "Block trading"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                    <p className="text-[11px] font-semibold text-white">Ambassador programme</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                      {detail.ambassador_status === "ambassador"
                        ? "This user is an active Ambassador. Downgrading removes privileges and tasks."
                        : "Upgrade this user to Ambassador to unlock the ambassador dashboard and privileges."}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runVoid(setAmbassadorStatusAction, {
                          user_id: String(detail.id),
                          action: detail.ambassador_status === "ambassador" ? "downgrade" : "make",
                        })
                      }
                      className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition disabled:opacity-60 ${
                        detail.ambassador_status === "ambassador"
                          ? "border-white/15 bg-white/5 text-slate-300 hover:text-white"
                          : "border-neon-amber/30 bg-neon-amber/10 text-neon-amber hover:bg-neon-amber/20"
                      }`}
                    >
                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Crown className="h-3 w-3" />}
                      {detail.ambassador_status === "ambassador" ? "Downgrade to user" : "Make Ambassador"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                    <p className="text-[11px] font-semibold text-white">Email verification</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                      {detail.email_verified ? "The email address is verified." : "The email address has not been verified yet."}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runVoid(adminToggleUserEmailVerifiedAction, { id: String(detail.id) })}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand-bright transition hover:bg-brand/20 disabled:opacity-60"
                    >
                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <BadgeCheck className="h-3 w-3" />}
                      {detail.email_verified ? "Mark unverified" : "Mark verified"}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-neon-red/20 bg-neon-red/[0.05] p-3.5">
                  <p className="text-[11px] font-semibold text-neon-red">Danger zone</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                    Permanently delete this account and its related records. The last administrator cannot be deleted.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDelete}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-1.5 text-[11px] font-semibold text-neon-red transition hover:bg-neon-red/20 disabled:opacity-60"
                  >
                    {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                    Delete account
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function UserProfileButton({ userId, name }: { userId: number; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-brand/40 hover:text-white"
        title={`Open ${name}'s profile`}
      >
        <Eye className="h-3 w-3" /> View
      </button>
      {open && <UserProfileModal userId={userId} onClose={() => setOpen(false)} />}
    </>
  );
}

function CreateUserModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(adminCreateUserAction, {});
  const [role, setRole] = useState("user");

  useEffect(() => {
    if (state.success) {
      router.refresh();
      const t = setTimeout(onClose, 900);
      return () => clearTimeout(t);
    }
  }, [state.success, router, onClose]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Create user"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0b1220] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <UserPlus className="h-4 w-4 text-brand-bright" /> Create account
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">Create a trader account or a new administrator with a specific role.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:text-white" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form action={action} className="max-h-[calc(100vh-10rem)] space-y-4 overflow-y-auto px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">Full name</span>
              <input name="name" required className="input" placeholder="Jane Doe" />
            </label>
            <label className="block">
              <span className="label">Username</span>
              <input name="username" required pattern="[a-z0-9_]{3,20}" className="input font-mono" placeholder="janedoe" />
            </label>
            <label className="block">
              <span className="label">Email</span>
              <input name="email" type="email" required className="input" placeholder="jane@example.com" />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input name="password" type="password" required minLength={8} className="input" placeholder="At least 8 characters" autoComplete="new-password" />
            </label>
            <label className="block">
              <span className="label">Account type</span>
              <select name="role" value={role} onChange={(e) => setRole(e.target.value)} className="input">
                <option value="user">Trader</option>
                <option value="admin">Administrator</option>
              </select>
            </label>
            {role === "admin" && (
              <label className="block">
                <span className="label">Admin role</span>
                <input name="admin_role" className="input" placeholder="admin, support, finance…" defaultValue="admin" />
              </label>
            )}
            <label className="block">
              <span className="label">Phone</span>
              <input name="phone" className="input" placeholder="+1 555 0100" />
            </label>
            <label className="block">
              <span className="label">Country</span>
              <input name="country" className="input" placeholder="United States" />
            </label>
            <label className="block">
              <span className="label">WhatsApp</span>
              <input name="whatsapp" className="input" placeholder="+15550100" />
            </label>
            <label className="block">
              <span className="label">Telegram</span>
              <input name="telegram" className="input" placeholder="@username" />
            </label>
            <label className="block sm:col-span-2">
              <span className="label">Zangi</span>
              <input name="zangi" className="input" placeholder="Zangi ID or phone" />
            </label>
          </div>
          <p className="text-[10px] text-slate-500">
            Created accounts are marked email-verified and receive a welcome notification. Passwords are stored hashed.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="btn-primary px-4 py-2 text-xs">
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
              {pending ? "Creating…" : "Create account"}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost px-4 py-2 text-xs">
              Cancel
            </button>
            {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
            {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateUserButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary shrink-0 px-4 py-2.5 text-xs">
        <UserPlus className="h-3.5 w-3.5" /> Create user
      </button>
      {open && <CreateUserModal onClose={() => setOpen(false)} />}
    </>
  );
}
