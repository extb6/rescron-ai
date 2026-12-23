import Link from "next/link";
import { Bot, Sprout, TrendingUp, type LucideIcon } from "lucide-react";
import { money } from "@/lib/format";

type Pt = { x: number; y: number };

/** Catmull-Rom → cubic Bezier, so the balance line stays smooth like the reference card. */
function smoothPath(points: Pt[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

const ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/app/plans", label: "Start earning", icon: Sprout },
  { href: "/app/bots", label: "AI Portfolios", icon: Bot },
  { href: "/app/trade", label: "Start trading", icon: TrendingUp },
];

export function BalanceCard({
  balance,
  netFlow,
  trend,
}: {
  balance: number;
  netFlow: number;
  /** Daily balance points for the last 7 days, ending with the current balance. */
  trend: number[];
}) {
  const width = 720;
  const height = 190;
  const padX = 8;
  const padTop = 18;
  const padBottom = 12;

  const values = trend.length >= 2 ? trend : [balance, balance];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const flat = span === 0;

  const pts: Pt[] = values.map((value, i) => ({
    x: padX + (i * (width - padX * 2)) / (values.length - 1),
    y: flat ? height * 0.56 : padTop + (1 - (value - min) / span) * (height - padTop - padBottom),
  }));

  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(2)} ${height} L ${pts[0].x.toFixed(2)} ${height} Z`;
  const last = pts[pts.length - 1];
  const positive = netFlow >= 0;

  return (
    <section aria-label="Available balance" className="balance-hero p-5 sm:p-7">
      {/* Decorative arcs echoing the reference card */}
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-44 h-[430px] w-[430px] rounded-full border border-white/[0.08]" />
      <div aria-hidden className="pointer-events-none absolute -right-8 -top-28 h-[310px] w-[310px] rounded-full border border-white/[0.06]" />
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-36 h-[200px] w-[200px] rounded-full bg-emerald-300/10 blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-2.5">
          <p className="text-sm font-medium tracking-[0.01em] text-white/90 sm:text-base">Available balance</p>
          <span aria-hidden className="balance-dot h-2 w-2 rounded-full bg-emerald-300" />
        </div>

        <p className="num mt-2 font-mono text-[2.35rem] font-bold leading-none tracking-[-0.045em] text-white sm:text-[3.35rem]">
          {money(balance)}
        </p>

        <p className="mt-3 text-xs sm:text-sm">
          <span className={`font-semibold ${positive ? "text-emerald-300" : "text-rose-300"}`}>
            {positive ? "+" : "−"}
            {money(Math.abs(netFlow))}
          </span>{" "}
          <span className="text-white/70">net cash flow this month</span>
        </p>

        <div className="relative mt-3 h-[120px] sm:mt-4 sm:h-[170px]">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Balance trend over the last 7 days"
          >
            <defs>
              <linearGradient id="balanceArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d1fae5" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#6ee7b7" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="balanceLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a7f3d0" />
                <stop offset="55%" stopColor="#ecfdf5" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>
            <line x1="0" x2={width} y1={height - 1} y2={height - 1} stroke="rgba(255,255,255,0.12)" strokeDasharray="2 8" />
            {!flat && <path d={area} fill="url(#balanceArea)" />}
            <path
              d={line}
              fill="none"
              stroke="url(#balanceLine)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="balance-line"
            />
          </svg>
          <span
            aria-hidden
            className="balance-end-dot"
            style={{ left: `${(last.x / width) * 100}%`, top: `${(last.y / height) * 100}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:mt-5 sm:gap-3.5">
          {ACTIONS.map((action) => (
            <Link key={action.href} href={action.href} className="balance-action group">
              <span className="balance-action-icon">
                <action.icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
              </span>
              <span className="text-[11px] font-medium leading-tight text-white/90 sm:text-[13px]">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
