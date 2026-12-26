"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowRight, Gift } from "lucide-react";
import { registerAction, type ActionState } from "@/app/actions/auth";
import { SubmitButton } from "@/components/app/SubmitButton";

export function RegisterForm({ referral = "" }: { referral?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(registerAction, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-neon-red/30 bg-neon-red/10 px-4 py-3 text-sm text-neon-red">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" required className="input" placeholder="Alex Morgan" />
        </div>
        <div>
          <label className="label" htmlFor="username">Username</label>
          <input id="username" name="username" required className="input" placeholder="alexm" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" placeholder="At least 8 characters" />
      </div>
      <div>
        <label className="label" htmlFor="referral">Referral code (optional)</label>
        <input id="referral" name="referral" defaultValue={referral} className="input font-mono uppercase" placeholder="Optional code" />
        {referral && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neon-lime">
            <Gift className="h-3.5 w-3.5" /> You were invited with code {referral}
          </p>
        )}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          Contact &amp; chat details <span className="font-normal normal-case text-slate-500">(optional)</span>
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Shared with our support and compliance team so we can reach you quickly about your account.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="phone">Phone number</label>
            <input id="phone" name="phone" className="input" placeholder="+1 555 0100" />
          </div>
          <div>
            <label className="label" htmlFor="country">Country</label>
            <input id="country" name="country" className="input" placeholder="United States" />
          </div>
          <div>
            <label className="label" htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" name="whatsapp" className="input" placeholder="+1 555 0100" />
          </div>
          <div>
            <label className="label" htmlFor="telegram">Telegram</label>
            <input id="telegram" name="telegram" className="input" placeholder="@username" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="zangi">Zangi</label>
            <input id="zangi" name="zangi" className="input" placeholder="Zangi ID or phone" />
          </div>
        </div>
      </div>
      <SubmitButton pendingText="Creating account...">
        Create Account <ArrowRight className="h-4 w-4" />
      </SubmitButton>
      <p className="text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-neon-cyan hover:text-neon-cyan/80">
          Sign in
        </Link>
      </p>
    </form>
  );
}
