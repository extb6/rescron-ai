"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { FEATURE_NAV } from "@/lib/features";

const LINKS = [
  { href: "/markets", label: "Markets" },
  { href: "/features", label: "Features", mega: true },
  { href: "/#portfolios", label: "AI Portfolios" },
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar({ loggedIn = false, isAdmin = false }: { loggedIn?: boolean; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobileFeatures, setMobileFeatures] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 140);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
      <div className="container-x flex h-[70px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((link) =>
            link.mega ? (
              <div key={link.href} className="relative" onMouseEnter={openMega} onMouseLeave={closeMega}>
                <button
                  type="button"
                  onClick={() => setMega((v) => !v)}
                  aria-expanded={mega}
                  className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-[13px] font-medium transition ${
                    mega ? "bg-white/[0.06] text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {link.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${mega ? "rotate-180" : ""}`} />
                </button>

                {mega && (
                  <div className="absolute left-1/2 top-full w-[680px] -translate-x-1/2 pt-3">
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
                      <div className="grid grid-cols-3 gap-2 p-4">
                        {FEATURE_NAV.map((group) => (
                          <div key={group.label}>
                            <p className="px-3 pb-2 pt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                              {group.label}
                            </p>
                            <div className="space-y-0.5">
                              {group.items.map((item) => (
                                <Link
                                  key={item.slug}
                                  href={`/features/${item.slug}`}
                                  onClick={() => setMega(false)}
                                  className="group flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.05]"
                                >
                                  <span
                                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]"
                                    style={{ color: item.accent }}
                                  >
                                    <item.icon className="h-3.5 w-3.5" />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[13px] font-semibold text-slate-100 group-hover:text-white">
                                      {item.name}
                                    </span>
                                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-slate-500">
                                      {item.short}
                                    </span>
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between border-t border-white/[0.06] bg-white/[0.02] px-6 py-3.5">
                        <p className="text-xs text-slate-400">
                          Ten market features, one account and one balance.
                        </p>
                        <Link
                          href="/features"
                          onClick={() => setMega(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-bright hover:gap-2.5 transition-all"
                        >
                          Compare all features <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {loggedIn ? (
            <Link href={isAdmin ? "/admin" : "/app"} className="btn-primary px-4 py-2.5 text-[13px]">
              {isAdmin ? "Admin console" : "Open dashboard"} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-[13px] font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
              >
                Sign in
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2.5 text-[13px]">
                Open account <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-200 lg:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-70px)] overflow-y-auto border-t border-white/[0.06] bg-ink-950/98 px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-0.5">
            {LINKS.map((link) =>
              link.mega ? (
                <div key={link.href}>
                  <button
                    type="button"
                    onClick={() => setMobileFeatures((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5"
                  >
                    Features
                    <ChevronDown className={`h-4 w-4 transition ${mobileFeatures ? "rotate-180" : ""}`} />
                  </button>
                  {mobileFeatures && (
                    <div className="mb-1 space-y-0.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1.5">
                      {FEATURE_NAV.flatMap((g) => g.items).map((item) => (
                        <Link
                          key={item.slug}
                          href={`/features/${item.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-slate-300 hover:bg-white/5 hover:text-white"
                        >
                          <item.icon className="h-3.5 w-3.5" style={{ color: item.accent }} />
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-white/[0.06] pt-3">
            {loggedIn ? (
              <Link href={isAdmin ? "/admin" : "/app"} className="btn-primary w-full">
                {isAdmin ? "Admin console" : "Open dashboard"}
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost w-full" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary w-full" onClick={() => setOpen(false)}>
                  Open free account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
