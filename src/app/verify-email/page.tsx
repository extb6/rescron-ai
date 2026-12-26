import Link from "next/link";
import { privatePageMetadata } from "@/lib/seo";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";
import { verifyEmailToken } from "@/lib/email-verify";
import { getPublicConfig } from "@/lib/site-config";
import { Logo } from "@/components/site/Logo";

export const dynamic = "force-dynamic";
export const metadata = privatePageMetadata("Verify Email", "Confirm your VornexChain email address.");

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const config = await getPublicConfig().catch(() => null);
  const result: { ok: boolean; email?: string; error?: string } | null = token
    ? await verifyEmailToken(token).catch(() => ({ ok: false, error: "Verification failed." }))
    : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#05080f] px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-ink-850 p-8 text-center shadow-panel">
        <Logo
          href="/"
          src={config?.favicon || "/icon.png"}
          name={config?.companyName || "VornexChain"}
          className="justify-center"
        />

        {!token ? (
          <>
            <span className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/30 bg-brand/15 text-brand-bright">
              <MailCheck className="h-6 w-6" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-white">Verify your email address</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Open the verification link we sent to your inbox. You can request a new link anytime from Settings → Profile &amp; KYC.
            </p>
            <Link href="/app/settings?tab=profile" className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
              Go to settings
            </Link>
          </>
        ) : result?.ok ? (
          <>
            <span className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-white">Email verified</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {result.email ? <><span className="text-slate-200">{result.email}</span> is now confirmed.</> : "Your email address is now confirmed."} You&apos;re all set.
            </p>
            <Link href="/app" className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
              Open dashboard
            </Link>
          </>
        ) : (
          <>
            <span className="mx-auto mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-neon-red/30 bg-neon-red/15 text-neon-red">
              <XCircle className="h-6 w-6" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-white">Link expired or invalid</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {result?.error || "This verification link is no longer valid."} Request a fresh link from Settings → Profile &amp; KYC.
            </p>
            <Link href="/app/settings?tab=profile" className="btn-primary mt-6 inline-flex px-5 py-2.5 text-sm">
              Go to settings
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
