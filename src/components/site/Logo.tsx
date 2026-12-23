import Link from "next/link";

type Size = "sm" | "md" | "lg";

const mark = { sm: 26, md: 30, lg: 38 };
const text = { sm: "text-[17px]", md: "text-[19px]", lg: "text-2xl" };

export function Logo({
  href = "/",
  compact = false,
  size = "md",
  className = "",
}: {
  href?: string;
  compact?: boolean;
  size?: Size;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="VornexChain home"
      className={`group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
    >
      <span className="relative inline-flex shrink-0 items-center justify-center">
        <img
          src="/brand/vornex-mark.png"
          alt=""
          width={mark[size]}
          height={Math.round(mark[size] * 0.88)}
          className="transition-transform duration-300 group-hover:scale-105"
          style={{ height: mark[size], width: "auto" }}
        />
      </span>
      {!compact && (
        <span className={`${text[size]} font-semibold tracking-[-0.02em] text-white`}>
          Vornex<span className="text-brand-gradient">Chain</span>
        </span>
      )}
    </Link>
  );
}
