"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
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
      <p className="text-center text-xs text-slate-500">
        Administrator?{" "}
        <Link href="/admin/login" className="font-semibold text-neon-amber/90 hover:text-neon-amber">
          Admin console sign in
        </Link>
      </p>
    </form>
  );
}
