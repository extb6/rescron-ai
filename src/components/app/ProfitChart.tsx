import { money } from "@/lib/format";

export function ProfitChart({ data }: { data: { label: string; value: number }[] }) {
  const width = 720;
  const height = 240;
  const padX = 12;
  const padY = 24;
  const max = Math.max(1, ...data.map((d) => d.value));
  const min = Math.min(0, ...data.map((d) => d.value));
  const span = max - min || 1;

  const pts = data.map((d, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(1, data.length - 1);
    const y = height - padY - ((d.value - min) / span) * (height - padY * 2);
    return { x, y, ...d };
  });

  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1]?.x ?? width},${height - padY} L${pts[0]?.x ?? 0},${height - padY} Z`;
  const total = data.reduce((s, d) => s + d.value, 0);
  const hasData = data.some((d) => d.value > 0);

  return (
    <div className="relative">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Profit · last 14 days</p>
          <p className="mt-1 font-mono text-3xl font-bold text-white">{money(total)}</p>
        </div>
        <span className="badge border-neon-lime/30 bg-neon-lime/10 text-neon-lime">AI payouts</span>
      </div>
      <div className="relative h-[240px] w-full">
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <defs>
            <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b8cff" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#22d3ee" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="profitLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b8cff" />
              <stop offset="55%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a3e635" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={padX} x2={width - padX} y1={padY + f * (height - padY * 2)} y2={padY + f * (height - padY * 2)} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 6" />
          ))}
          {hasData && (
            <>
              <path d={area} fill="url(#profitFill)" />
              <path d={line} fill="none" stroke="url(#profitLine)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="3" fill="#04050a" stroke="#22d3ee" strokeWidth="1.8" />
              ))}
            </>
          )}
          {!hasData && (
            <text x={width / 2} y={height / 2} textAnchor="middle" fill="rgba(148,163,184,0.7)" fontSize="14">
              Activate a bot to start earning daily profits
            </text>
          )}
        </svg>
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-500">
        {data.filter((_, i) => i % Math.max(1, Math.ceil(data.length / 7)) === 0).map((d, i) => (
          <span key={`${d.label}-${i}`}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}
