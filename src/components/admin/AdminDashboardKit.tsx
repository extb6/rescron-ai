import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Frosted dashboard card used across the admin overview. */
export function AdmCard({
  children,
  className = "",
  tone = "",
}: {
  children: ReactNode;
  className?: string;
  tone?: "" | "emerald" | "violet" | "amber";
}) {
  const toneClass = tone ? ` adm-card-${tone}` : "";
  return <section className={`adm-card${toneClass} p-5 sm:p-6 ${className}`}>{children}</section>;
}

/** Small stat tile inside an AdmCard (ACTIVE / BANNED / TODAY etc.). */
export function MiniStat({
  label,
  value,
  color = "text-white",
  sub,
}: {
  label: string;
  value: string | number;
  color?: string;
  sub?: string;
}) {
  return (
    <div className="adm-tile">
      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={`mt-1.5 font-mono text-[15px] font-bold leading-none num ${color}`}>{value}</p>
      {sub && <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">{sub}</p>}
    </div>
  );
}

/** Pill label at the top of each card. */
export function CardPill({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`adm-pill ${className}`}>{children}</span>;
}

type Tone = {
  /** Header strip classes (tint + border). */
  head: string;
  /** Title text colour. */
  title: string;
  /** Count badge classes. */
  badge: string;
};

export const TABLE_TONES: Record<"green" | "pink" | "amber" | "violet" | "cyan" | "blue" | "slate", Tone> = {
  green: {
    head: "border-b border-emerald-400/10 bg-emerald-400/[0.07]",
    title: "text-emerald-300",
    badge: "bg-emerald-400/15 text-emerald-300",
  },
  pink: {
    head: "border-b border-rose-400/10 bg-rose-400/[0.07]",
    title: "text-rose-300",
    badge: "bg-rose-400/15 text-rose-300",
  },
  amber: {
    head: "border-b border-amber-400/10 bg-amber-400/[0.07]",
    title: "text-amber-300",
    badge: "bg-amber-400/15 text-amber-300",
  },
  violet: {
    head: "border-b border-violet-400/10 bg-violet-400/[0.08]",
    title: "text-violet-300",
    badge: "bg-violet-400/15 text-violet-300",
  },
  cyan: {
    head: "border-b border-cyan-400/10 bg-cyan-400/[0.07]",
    title: "text-cyan-300",
    badge: "bg-cyan-400/15 text-cyan-300",
  },
  blue: {
    head: "border-b border-brand/15 bg-brand/[0.09]",
    title: "text-brand-bright",
    badge: "bg-brand/20 text-brand-bright",
  },
  slate: {
    head: "border-b border-white/[0.06] bg-white/[0.03]",
    title: "text-slate-200",
    badge: "bg-white/10 text-slate-300",
  },
};

/** Recent activity table card with tinted header, count badge and VIEW ALL link. */
export function RecentTable({
  title,
  count,
  href,
  tone = "slate",
  headers,
  rows,
  minWidth = 560,
  className = "",
}: {
  title: string;
  count: number;
  href: string;
  tone?: keyof typeof TABLE_TONES;
  headers: string[];
  rows: ReactNode[][];
  minWidth?: number;
  className?: string;
}) {
  const t = TABLE_TONES[tone];
  return (
    <section className={`adm-table-card ${className}`}>
      <div className={`flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 ${t.head}`}>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <h3 className={`font-mono text-[11px] font-semibold uppercase leading-tight tracking-[0.14em] ${t.title}`}>{title}</h3>
          <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${t.badge}`}>{count}</span>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300 transition hover:text-white"
        >
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="px-4 py-10 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-slate-500">
          No records found
        </p>
      ) : (
        <div className="overflow-x-auto no-scrollbar">
          <table className="adm-table w-full text-left" style={{ minWidth }}>
            <thead>
              <tr>
                {headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((cells, i) => (
                <tr key={i}>
                  {cells.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
