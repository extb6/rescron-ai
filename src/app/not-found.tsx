import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div className="grid-bg radial-fade absolute inset-0 opacity-50" />
      <div className="absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-neon-violet/20 blur-[120px]" />
      <div className="relative text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-neon-cyan">
          <Radar className="h-7 w-7" />
        </span>
        <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-neon-violet">Error 404</p>
        <h1 className="mt-3 text-4xl font-bold text-white sm:text-5xl">Signal lost</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-400">
          The page you are looking for is not on the grid. Head back to the terminal and try again.
        </p>
        <Link href="/" className="btn-primary mt-8">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
    </main>
  );
}
