import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function AdminAuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#04060b] px-4 py-6 sm:px-6 sm:py-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -top-44 left-1/2 h-80 w-[560px] max-w-[120vw] -translate-x-1/2 rounded-full bg-neon-amber/10 blur-[110px]" />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <img src="/brand/vornex-mark.png" alt="VornexChain" width={28} height={28} className="h-7 w-auto" />
          <span className="text-sm font-semibold tracking-[-0.02em] text-white">
            Vornex<span className="text-neon-amber">Admin</span>
          </span>
        </Link>
        <span className="rounded-md border border-neon-amber/25 bg-neon-amber/[0.07] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-neon-amber sm:text-[10px]">
          Restricted area
        </span>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-10">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080c15]/95 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.95)]">
          <div className="h-1 w-full bg-gradient-to-r from-neon-amber via-brand to-neon-violet" />
          <div className="p-5 sm:p-8">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neon-amber/25 bg-neon-amber/10 text-neon-amber">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
                  Administrator console
                </p>
                <h1 className="mt-0.5 text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h1>
              </div>
            </div>
            {description && <p className="mt-4 text-sm leading-relaxed text-slate-400">{description}</p>}
            <div className="mt-6">{children}</div>
          </div>
          <div className="border-t border-white/[0.06] bg-black/25 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600 sm:px-8 sm:text-[10px]">
            Encrypted session · Activity logged
          </div>
        </div>
        {footer}
      </div>

      <footer className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 text-[11px] text-slate-600 sm:flex-row">
        <span>© VornexChain Operations</span>
        <Link href="/" className="transition hover:text-slate-300">
          ← Back to website
        </Link>
      </footer>
    </main>
  );
}
