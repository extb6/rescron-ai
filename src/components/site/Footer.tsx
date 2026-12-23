import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-black/40">
      <div className="glow-line absolute inset-x-0 top-0" />
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Rescron AI uses advanced AI robots trained on extensive trading data and algorithms to analyze market
            trends and execute profitable trades with high precision.
          </p>
          <p className="mt-4 font-mono text-xs text-slate-600">
            Trading involves risk. Past performance does not guarantee future results.
          </p>
        </div>
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Platform</p>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><a href="#features" className="hover:text-neon-cyan">Features</a></li>
            <li><a href="#pricing" className="hover:text-neon-cyan">AI Portfolios</a></li>
            <li><a href="#how" className="hover:text-neon-cyan">How it works</a></li>
            <li><a href="#faq" className="hover:text-neon-cyan">FAQ</a></li>
          </ul>
        </div>
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Account</p>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><Link href="/login" className="hover:text-neon-cyan">Sign in</Link></li>
            <li><Link href="/register" className="hover:text-neon-cyan">Create account</Link></li>
            <li><Link href="/app" className="hover:text-neon-cyan">Dashboard</Link></li>
            <li><Link href="/api/health" className="hover:text-neon-cyan">System status</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-6">
        <div className="container-x flex flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Rescron AI. All rights reserved.</p>
          <p className="font-mono">Next.js · Neon Postgres · Vercel-ready</p>
        </div>
      </div>
    </footer>
  );
}
