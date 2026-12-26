"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { menuIcon } from "@/lib/menu-icons";
import type { MenuNode } from "@/lib/menu-types";

function isActive(pathname: string, href: string) {
  const clean = href.split("?")[0];
  if (clean === "/app" || clean === "/admin") return pathname === clean;
  return pathname === clean || pathname.startsWith(clean + "/");
}

/**
 * Floating dark-glass tab bar for the user dashboard (and admin console on small screens).
 * The gradient only lights up on the active tab and briefly on the tab the user taps.
 */
export function MobileTabBar({ items }: { items: MenuNode[] }) {
  const pathname = usePathname();
  const [pressed, setPressed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function tap(id: string) {
    setPressed(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPressed(null), 620);
  }

  if (!items.length) return null;

  return (
    <nav
      aria-label="Dashboard navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-1 rounded-[26px] border border-white/10 bg-ink-950/70 p-1.5 shadow-[0_28px_70px_-22px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
        {items.map((item) => {
          const Icon = menuIcon(item.icon);
          const active = isActive(pathname, item.href);
          const lit = active || pressed === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onPointerDown={() => tap(item.id)}
              onClick={() => tap(item.id)}
              className="group relative flex flex-1 flex-col items-center justify-center gap-1 rounded-[20px] px-1 py-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              {/* Gradient wash — only on the active / just-tapped tab */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-[20px] transition-all duration-300 ${
                  lit ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{
                  background: lit
                    ? "radial-gradient(120% 130% at 50% -10%, rgba(59,140,255,0.5) 0%, rgba(168,85,247,0.22) 46%, rgba(5,8,15,0) 78%)"
                    : "radial-gradient(120% 130% at 50% -10%, rgba(255,255,255,0.09) 0%, rgba(5,8,15,0) 70%)",
                }}
              />
              {pressed === item.id && (
                <span
                  aria-hidden
                  className="vx-tab-ring pointer-events-none absolute left-1/2 top-3 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-bright/60"
                />
              )}
              <span
                className={`relative flex h-8 w-8 items-center justify-center rounded-2xl transition-all duration-300 ${
                  lit
                    ? "bg-gradient-to-br from-brand via-[#5b7cff] to-neon-violet text-white shadow-[0_10px_24px_-8px_rgba(91,140,255,0.95),inset_0_1px_0_rgba(255,255,255,0.35)]"
                    : "text-slate-400 group-hover:-translate-y-0.5 group-hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] transition-transform duration-300 ${
                    pressed === item.id ? "vx-tab-pop" : active ? "vx-tab-float" : "group-hover:scale-110"
                  }`}
                />
              </span>
              <span
                className={`relative text-[10px] leading-none tracking-[-0.01em] transition-colors duration-300 ${
                  lit ? "font-semibold text-white" : "font-medium text-slate-500 group-hover:text-slate-300"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
