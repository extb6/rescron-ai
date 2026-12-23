"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { HistoryPoint } from "@/lib/market";

interface PriceChartProps {
  data: HistoryPoint[];
  positive?: boolean;
  height?: number;
  showGrid?: boolean;
  showAxis?: boolean;
  kind?: "currency" | "price";
  decimals?: number;
  className?: string;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;

  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function fmt(value: number, decimals: number, compact: boolean): string {
  if (compact) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function axisLabel(timestamp: number, spanMs: number): string {
  if (spanMs <= 2 * 86_400_000)
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(timestamp));
  if (spanMs <= 14 * 86_400_000)
    return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(new Date(timestamp));
  if (spanMs <= 120 * 86_400_000)
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(timestamp));
  return new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(timestamp));
}

export function PriceChart({
  data,
  positive,
  height = 320,
  showGrid = true,
  showAxis = true,
  kind = "price",
  decimals = 2,
  className = "",
}: PriceChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const update = () => setWidth(Math.max(240, Math.round(element.getBoundingClientRect().width)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const chart = useMemo(() => {
    if (!data || data.length === 0) return null;

    const padLeft = 8;
    const padRight = showAxis ? 64 : 8;
    const padTop = 16;
    const padBottom = showAxis ? 30 : 8;
    const plotWidth = width - padLeft - padRight;
    const plotHeight = height - padTop - padBottom;

    const values = data.map((point) => point.price);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const span = rawMax - rawMin;
    const padding = span > 0 ? span * 0.08 : Math.max(rawMax * 0.01, 0.01);
    const min = rawMin - padding;
    const max = rawMax + padding;
    const fullSpan = max - min || 1;

    const points = data.map((point, index) => {
      const x = padLeft + (index / Math.max(1, data.length - 1)) * plotWidth;
      const y = padTop + (1 - (point.price - min) / fullSpan) * plotHeight;
      return { x, y, price: point.price, t: point.t };
    });

    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(2)},${(padTop + plotHeight).toFixed(2)} L${points[0].x.toFixed(2)},${(padTop + plotHeight).toFixed(2)} Z`;

    const xTickCount = width < 420 ? 3 : 5;
    const yTickCount = width < 420 ? 4 : 5;

    const yTicks = showAxis
      ? Array.from({ length: yTickCount }, (_, index) => {
          const ratio = index / (yTickCount - 1);
          const value = max - ratio * fullSpan;
          const y = padTop + ratio * plotHeight;
          return { value, y, label: fmt(value, decimals, kind === "currency") };
        })
      : [];

    const xTicks = showAxis
      ? Array.from({ length: xTickCount }, (_, index) => {
          const ratio = index / (xTickCount - 1);
          const dataIndex = Math.round(ratio * (data.length - 1));
          const point = data[dataIndex];
          return {
            x: padLeft + ratio * plotWidth,
            label: axisLabel(point.t, data[data.length - 1].t - data[0].t),
          };
        })
      : [];

    return { points, linePath, areaPath, yTicks, xTicks, plotWidth, plotHeight, padLeft, padTop, min, max };
  }, [data, decimals, height, kind, showAxis, width]);

  if (!chart) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-slate-500 ${className}`}
        style={{ height }}
      >
        No chart data
      </div>
    );
  }

  const isUp = positive ?? data[data.length - 1].price >= data[0].price;
  const color = isUp ? "#2DD4A7" : "#FF6B7A";
  const hovered = hoverIndex !== null ? chart.points[hoverIndex] : null;

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const xInViewBox = ((event.clientX - rect.left) / rect.width) * width;
    const ratio = (xInViewBox - chart.padLeft) / chart.plotWidth;
    const index = Math.round(Math.max(0, Math.min(1, ratio)) * (data.length - 1));
    setHoverIndex(index);
  };

  const formatValue = (value: number) =>
    kind === "currency" ? `$${fmt(value, 2, true)}` : fmt(value, decimals, false);

  const tooltipDate = hovered
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(hovered.t))
    : "";

  const tooltipLeft = hovered ? Math.min(88, Math.max(12, (hovered.x / width) * 100)) : 50;

  return (
    <div ref={containerRef} className={`relative w-full select-none ${className}`} style={{ height }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-full w-full touch-pan-y overflow-visible"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIndex(null)}
        role="img"
        aria-label={`Price chart, ${isUp ? "up" : "down"} over the selected period`}
      >
        <defs>
          <linearGradient id={`area-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="70%" stopColor={color} stopOpacity="0.04" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {showGrid
          ? chart.yTicks.map((tick) => (
              <line
                key={tick.y}
                x1={chart.padLeft}
                x2={width - (showAxis ? 56 : 8)}
                y1={tick.y}
                y2={tick.y}
                stroke="rgba(148,177,226,0.09)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            ))
          : null}

        {showAxis
          ? chart.yTicks.map((tick) => (
              <text
                key={`label-${tick.y}`}
                x={width - 4}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="11"
                fill="rgba(134,149,178,0.85)"
                fontFamily="var(--font-geist-mono), monospace"
              >
                {tick.label}
              </text>
            ))
          : null}

        <path d={chart.areaPath} fill={`url(#area-${gradientId})`} />
        <path
          d={chart.linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {showAxis
          ? chart.xTicks.map((tick, index) => (
              <text
                key={`${tick.x}-${index}`}
                x={tick.x}
                y={height - 8}
                textAnchor={index === 0 ? "start" : index === chart.xTicks.length - 1 ? "end" : "middle"}
                fontSize="11"
                fill="rgba(134,149,178,0.8)"
                fontFamily="var(--font-geist-mono), monospace"
              >
                {tick.label}
              </text>
            ))
          : null}

        {hovered ? (
          <g>
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={chart.padTop - 4}
              y2={height - (showAxis ? 26 : 6)}
              stroke="rgba(210,225,255,0.35)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <circle cx={hovered.x} cy={hovered.y} r="8" fill={color} opacity="0.18" />
            <circle cx={hovered.x} cy={hovered.y} r="4" fill="#070C15" stroke={color} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          </g>
        ) : null}
      </svg>

      {hovered ? (
        <div
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-xl border border-white/15 bg-ink-800/95 px-3 py-2 shadow-2xl backdrop-blur-md"
          style={{ left: `${tooltipLeft}%` }}
        >
          <div className="num text-sm font-semibold text-white">{formatValue(hovered.price)}</div>
          <div className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-slate-400">{tooltipDate}</div>
        </div>
      ) : null}
    </div>
  );
}
