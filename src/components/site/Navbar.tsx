"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/trade-sectors", label: "Trade Sectors" },
  { href: "/app/trade", label: "Futures Trading" },
  { href: "/app/trade", label: "Margin Trading" },
  { href: "/app/trade", label: "Forex Trading" },
];

const COMPANY = [
  { href: "/about", label: "About Us" },
  { href: "/license", label: "License & Regulation" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ loggedIn = false, isAdmin = false }: { loggedIn?: boolean; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState(false);
  const pathname = usePathname();
  const companyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setCompany(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCompany(false);
        setOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (companyRef.current && !companyRef.current.contains(e.target as Node)) setCompany(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0a0a14]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((link, i) => (
            <Link
              key={`${link.href}-${i}`}
              href={link.href}
              aria-current={isActive(link.href) && link.href !== "/app/trade" ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                isActive(link.href) ? "text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div ref={companyRef} className="relative">
            <button
              type="button"
              onClick={() => setCompany((v) => !v)}
              aria-expanded={company}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-300 transition hover:text-white"
            >
              Company
              <ChevronDown className={`h-3.5 w-3.5 transition ${company ? "rotate-180" : ""}`} />
            </button>
            {company && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-56 overflow-hidden rounded-xl border border-vx-border bg-[#12121c] p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
                  {COMPANY.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-vx-muted hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-vx-border bg-vx-card/60 px-3 text-xs font-medium text-slate-300 transition hover:text-white"
            aria-label="Language: English"
          >
            <Globe className="h-3.5 w-3.5" /> English <ChevronDown className="h-3 w-3" />
          </button>
          {loggedIn ? (
            <Link
              href={isAdmin ? "/admin" : "/app"}
              className="inline-flex h-9 items-center rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-4 text-sm font-medium text-white transition hover:opacity-90"
            >
              {isAdmin ? "Admin console" : "Dashboard"}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg border border-vx-border bg-vx-card/60 px-4 text-sm font-medium text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-4 text-sm font-medium text-white transition hover:opacity-90"
              >
                Open Account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-white transition hover:bg-white/5 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.06] bg-[#0a0a14]/95 px-5 py-4 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {LINKS.map((link, i) => (
              <Link
                key={`m-${link.href}-${i}`}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <p className="mt-3 px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Company
            </p>
            {COMPANY.map((item) => (
              <Link
                key={`mc-${item.href}`}
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.06] pt-4">
            {loggedIn ? (
              <Link
                href={isAdmin ? "/admin" : "/app"}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-4 text-sm font-medium text-white"
              >
                {isAdmin ? "Admin console" : "Dashboard"}
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-vx-border px-4 text-sm font-medium text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-4 text-sm font-medium text-white"
                >
                  Open Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
