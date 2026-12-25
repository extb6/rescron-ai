"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import {
  adminChangePasswordAction,
  adminForgotPasswordAction,
  adminLoginAction,
  adminResetPasswordAction,
  setupAdminAction,
  type AdminAuthState,
} from "@/app/actions/admin-auth";
import { SubmitButton } from "@/components/app/SubmitButton";

const adminButton =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 text-sm font-bold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";

function Feedback({ state }: { state: AdminAuthState }) {
  if (state.error) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-neon-red/30 bg-neon-red/10 px-4 py-3 text-sm text-neon-red">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
      </div>
    );
  }
  if (state.success) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-neon-lime/30 bg-neon-lime/10 px-4 py-3 text-sm text-neon-lime">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {state.success}
      </div>
    );
  }
  return null;
}

function Notice({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="mb-5 flex items-start gap-2 rounded-xl border border-neon-lime/30 bg-neon-lime/10 px-4 py-3 text-sm text-neon-lime">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {children}
    </div>
  );
}

export function AdminLoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<AdminAuthState, FormData>(adminLoginAction, {});

  return (
    <form action={action} className="space-y-4">
      <Notice>{notice}</Notice>
      <Feedback state={state} />
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="admin-email">
          Admin email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          placeholder="admin@yourdomain.com"
        />
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="admin-password">
            Password
          </label>
          <Link href="/admin/forgot-password" className="text-[11px] font-medium text-neon-amber hover:underline">
            Forgot password?
          </Link>
        </div>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input"
          placeholder="••••••••"
        />
      </div>
      <SubmitButton className={adminButton} pendingText="Verifying...">
        <ShieldCheck className="h-4 w-4" /> Sign in to admin console
      </SubmitButton>
      <p className="text-center text-xs text-slate-500">
        Not an administrator?{" "}
        <Link href="/login" className="font-semibold text-brand-bright hover:underline">
          User sign in
        </Link>
      </p>
    </form>
  );
}

export function AdminSetupForm() {
  const [state, action] = useActionState<AdminAuthState, FormData>(setupAdminAction, {});

  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="setup-name">
          Full name
        </label>
        <input id="setup-name" name="name" type="text" required autoComplete="name" className="input" placeholder="Jane Operator" />
      </div>
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="setup-username">
          Username
        </label>
        <input
          id="setup-username"
          name="username"
          type="text"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-zA-Z0-9_]{3,20}"
          autoComplete="username"
          className="input"
          placeholder="admin"
        />
      </div>
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="setup-email">
          Admin email
        </label>
        <input id="setup-email" name="email" type="email" required autoComplete="email" className="input" placeholder="admin@yourdomain.com" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="setup-password">
            Password
          </label>
          <input
            id="setup-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="setup-confirm">
            Confirm
          </label>
          <input
            id="setup-confirm"
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
            placeholder="Repeat password"
          />
        </div>
      </div>
      <SubmitButton className={adminButton} pendingText="Creating administrator...">
        <KeyRound className="h-4 w-4" /> Create admin account
      </SubmitButton>
      <p className="text-center text-xs text-slate-500">
        This one-time setup locks automatically once an administrator exists.
      </p>
    </form>
  );
}

export function AdminForgotForm() {
  const [state, action] = useActionState<AdminAuthState, FormData>(adminForgotPasswordAction, {});

  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="forgot-email">
          Admin email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="input"
          placeholder="admin@yourdomain.com"
        />
      </div>
      <SubmitButton className={adminButton} pendingText="Sending reset link...">
        <ArrowRight className="h-4 w-4" /> Send reset link
      </SubmitButton>
      <p className="text-center text-xs text-slate-500">
        Remembered it?{" "}
        <Link href="/admin/login" className="font-semibold text-neon-amber hover:underline">
          Back to admin sign in
        </Link>
      </p>
    </form>
  );
}

export function AdminResetForm({ token }: { token: string }) {
  const [state, action] = useActionState<AdminAuthState, FormData>(adminResetPasswordAction, {});

  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <input type="hidden" name="token" value={token} />
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="reset-password">
          New password
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
          placeholder="At least 8 characters"
        />
      </div>
      <div>
        <label className="label font-mono text-[10px] uppercase tracking-[0.18em]" htmlFor="reset-confirm">
          Confirm new password
        </label>
        <input
          id="reset-confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input"
          placeholder="Repeat new password"
        />
      </div>
      <SubmitButton className={adminButton} pendingText="Updating password...">
        <KeyRound className="h-4 w-4" /> Set new password
      </SubmitButton>
    </form>
  );
}

export function AdminPasswordForm() {
  const [state, action] = useActionState<AdminAuthState, FormData>(adminChangePasswordAction, {});

  return (
    <form action={action} className="space-y-4">
      <Feedback state={state} />
      <div>
        <label className="label" htmlFor="admin-current-password">
          Current password
        </label>
        <input
          id="admin-current-password"
          name="current"
          type="password"
          required
          autoComplete="current-password"
          className="input"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="admin-new-password">
            New password
          </label>
          <input
            id="admin-new-password"
            name="next"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="admin-confirm-password">
            Confirm new password
          </label>
          <input
            id="admin-confirm-password"
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="input"
          />
        </div>
      </div>
      <button type="submit" className="btn-primary h-10 px-5 text-sm">
        <ShieldCheck className="h-4 w-4" /> Update admin password
      </button>
    </form>
  );
}
