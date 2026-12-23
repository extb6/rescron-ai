"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowRight, LockKeyhole } from "lucide-react";
import { loginAction, type ActionState } from "@/app/actions/auth";
import { SubmitButton } from "@/components/app/SubmitButton";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && (
        <div className="flex items-start gap-2 rounded-xl border border-neon-red/30 bg-neon-red/10 px-4 py-3 text-sm text-neon-red">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" placeholder="••••••••" />
      </div>
      <SubmitButton pendingText="Signing in...">
        Sign In <ArrowRight className="h-4 w-4" />
      </SubmitButton>
      <p className="text-center text-sm text-slate-400">
        New to Rescron AI?{" "}
        <Link href="/register" className="font-semibold text-neon-cyan hover:text-neon-cyan/80">
          Create an account
        </Link>
      </p>
      <div className="rounded-xl border border-white/10 bg-black/30 p-3 font-mono text-[11px] leading-relaxed text-slate-500">
        <p className="flex items-center gap-1.5 text-slate-400">
          <LockKeyhole className="h-3.5 w-3.5 text-neon-violet" /> Demo access
        </p>
        <p className="mt-1.5">Trader: demo@rescron.ai / Demo#2025</p>
        <p>Admin: admin@rescron.ai / Rescron#2025</p>
      </div>
    </form>
  );
}
