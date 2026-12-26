import { money } from "@/lib/format";

export type EquitySegment = { label: string; value: number; color: string };

const R = 84;
const CIRC = 2 * Math.PI * R;

function pctLabel(value: number, total: number) {
  if (total <= 0 || value <= 0) return "0%";
  const pct = (value / total) * 100;
  if (pct >= 99.95) return "100%";
  if (pct < 0.05) return "0%";
  return `${pct.toFixed(1)}%`;
}

export function AdminEquityDonut({
  total,
  segments,
  className = "",
}: {
  total: number;
  segments: EquitySegment[];
  className?: string;
}) {
  const positive = segments.filter((s) => s.value > 0);
  let offset = 0;

  return (
    <section className={`adm-card flex flex-col p-5 sm:p-6 ${className}`}>
      <div>
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-white">Equity Breakdown</h2>
        <p className="adm-caption mt-1">By trading module</p>
      </div>

      <div className="relative mx-auto mt-5 h-[232px] w-[232px]">
        <svg viewBox="0 0 232 232" className="h-full w-full" role="img" aria-label="Equity breakdown">
          <circle cx="116" cy="116" r={R} fill="none" stroke="rgba(148,177,226,0.1)" strokeWidth="30" />
          {total > 0 &&
            positive.map((s) => {
              const len = (s.value / total) * CIRC;
              const dash = `${Math.max(0, len - 1.5)} ${CIRC - Math.max(0, len - 1.5)}`;
              const el = (
                <circle
                  key={s.label}
                  cx="116"
                  cy="116"
                  r={R}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="30"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 116 116)"
                />
              );
              offset += len;
              return el;
            })}
          <circle cx="116" cy="116" r="66" fill="rgba(5,8,15,0.55)" />
          <text
            x="116"
            y="112"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="14.5"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
          >
            {money(total)}
          </text>
          <text
            x="116"
            y="130"
            textAnchor="middle"
            fill="#64748b"
            fontSize="8.5"
            letterSpacing="2"
            fontFamily="ui-monospace, monospace"
          >
            TOTAL
          </text>
        </svg>
      </div>

      <div className="mt-5">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-3 border-b border-white/[0.05] py-2.5 last:border-0">
            <span className="flex items-center gap-2.5 text-xs text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="font-mono text-xs font-semibold text-slate-200">{pctLabel(s.value, total)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
