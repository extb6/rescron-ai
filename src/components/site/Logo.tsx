import Link from "next/link";

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-neon-violet/40 bg-black/60 shadow-neon-violet">
        <img src="/brand/logo-square.png" alt="Rescron AI" className="h-8 w-8 object-contain" />
      </span>
      {!compact && (
        <span className="text-lg font-bold tracking-tight text-white">
          Rescron<span className="neon-text-violet"> AI</span>
        </span>
      )}
    </Link>
  );
}
