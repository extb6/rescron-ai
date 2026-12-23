import Link from "next/link";

type Size = "sm" | "md" | "lg";

const height = { sm: 24, md: 30, lg: 38 };

export function Logo({
  href = "/",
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
      className={`group inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-vx-primary/60 ${className}`}
    >
      <img
        src="/images/logo.png"
        alt="VornexChain"
        style={{ height: height[size] }}
        className="w-auto transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </Link>
  );
}
