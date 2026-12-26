import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { ArrowLeft, Bot, ShieldCheck, Sparkles } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth";
import { Logo } from "@/components/site/Logo";

export const metadata = privatePageMetadata("Sign In", "Sign in to your VornexChain account.");
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser().catch(() => null);
  if (user) redirect(user.role === "admin" ? "/admin" : "/app");
  const { next } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="grid-bg radial-fade absolute inset-0 opacity-60" />
      <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-neon-violet/25 blur-[130px]" />
      <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-neon-cyan/20 blur-[130px]" />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900/80 shadow-[0_0_100px_-30px_rgba(59,140,255,0.6)] backdrop-blur-xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between border-r border-white/5 bg-gradient-to-br from-neon-violet/20 via-transparent to-neon-cyan/10 p-8 lg:flex">
          <Logo />
          <div>
            <p className="eyebrow">Welcome back</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-white">
              Your trading desk is <span className="neon-text">live</span>.
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                [Bot, "SpotGride Bots running 24/7"],
                [Sparkles, "Scheduled payouts credited automatically"],
                [ShieldCheck, "Withdraw anytime after review"],
              ].map(([Icon, text], i) => {
                const I = Icon as typeof Bot;
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-neon-cyan">
                      <I className="h-4 w-4" />
                    </span>
                    {text as string}
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="font-mono text-[11px] text-slate-500">Secured with HTTP-only JWT sessions</p>
        </div>

        <div className="p-7 sm:p-9">
          <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <h1 className="text-2xl font-bold text-white">Sign in to VornexChain</h1>
          <p className="mt-1.5 text-sm text-slate-400">Access your dashboard, bots and payouts.</p>
          <div className="mt-7">
            <LoginForm next={next} />
          </div>
        </div>
      </div>
    </main>
  );
}
