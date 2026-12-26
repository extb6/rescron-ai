import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, Gauge, Gift, Sparkles } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSessionUser } from "@/lib/auth";
import { Logo } from "@/components/site/Logo";

export const metadata = privatePageMetadata("Create Account", "Open a VornexChain account and start trading in minutes.");
export const dynamic = "force-dynamic";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const user = await getSessionUser().catch(() => null);
  if (user) redirect(user.role === "admin" ? "/admin" : "/app");
  const { ref } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="grid-bg radial-fade absolute inset-0 opacity-60" />
      <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-neon-cyan/20 blur-[130px]" />
      <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-neon-violet/25 blur-[130px]" />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900/80 shadow-[0_0_100px_-30px_rgba(34,211,238,0.5)] backdrop-blur-xl lg:grid-cols-2">
        <div className="p-7 sm:p-9">
          <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-400">Start earning with automated trading and managed strategies.</p>
          <div className="mt-7">
            <RegisterForm referral={ref} />
          </div>
        </div>

        <div className="relative hidden flex-col justify-between border-l border-white/5 bg-gradient-to-br from-neon-cyan/15 via-transparent to-neon-violet/20 p-8 lg:flex">
          <Logo />
          <div>
            <p className="eyebrow">Why VornexChain</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-white">
              Trade smarter from <span className="neon-text">day one</span>.
            </h2>
            <ul className="mt-6 space-y-3 text-sm text-slate-300">
              {[
                [Gauge, "Managed SpotGride Bots with scheduled payouts"],
                [BadgeCheck, "Capital returned at the end of each cycle"],
                [Gift, "Referral rewards and loyalty levels"],
              ].map(([Icon, text], i) => {
                const I = Icon as typeof Gauge;
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-neon-lime">
                      <I className="h-4 w-4" />
                    </span>
                    {text as string}
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="font-mono text-[11px] text-slate-500">No credit card required · Free to join</p>
        </div>
      </div>
    </main>
  );
}
