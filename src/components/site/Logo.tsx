import Link from "next/link";

type Size = "sm" | "md" | "lg";

const markPx = { sm: 26, md: 32, lg: 40 };
const textClass = {
  sm: "text-[15px]",
  md: "text-[19px]",
  lg: "text-[23px]",
};

export function Logo({
  href = "/",
  size = "md",
  className = "",
  src = "/icon.png",
  name = "VornexChain",
  showName = true,
}: {
  href?: string;
  compact?: boolean;
  showName?: boolean;
  size?: Size;
  className?: string;
  src?: string;
  name?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${name} home`}
      className={`group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-vx-primary/60 ${className}`}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={markPx[size]}
        height={markPx[size]}
        style={{ height: markPx[size], width: markPx[size] }}
        className="shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
      />
      {showName && (
        <span
          className={`whitespace-nowrap font-bold leading-none tracking-[-0.03em] text-white ${textClass[size]}`}
        >
          {name}
        </span>
      )}
    </Link>
  );
}
