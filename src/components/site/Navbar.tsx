"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Layers, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";

export type NavSector = { slug: string; name: string };

const COMPANY = [
  { href: "/about", label: "About Us" },
  { href: "/license", label: "License & Regulation" },
  { href: "/faqs", label: "FAQs" },
  { href: "/blog", label: "Blog" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  loggedIn = false,
  isAdmin = false,
  logo,
  companyName = "VornexChain",
  sectors = [],
}: {
  loggedIn?: boolean;
  isAdmin?: boolean;
  logo?: string;
  companyName?: string;
  sectors?: NavSector[];
}) {
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState(false);
  const [sectorOpen, setSectorOpen] = useState(false);
  const pathname = usePathname();
  const companyRef = useRef<HTMLDivElement>(null);
  const sectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setCompany(false);
    setSectorOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCompany(false);
        setSectorOpen(false);
        setOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (companyRef.current && !companyRef.current.contains(t)) setCompany(false);
      if (sectorRef.current && !sectorRef.current.contains(t)) setSectorOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const navLinkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-[13px] font-medium transition ${
      isActive(href) ? "bg-white/[0.06] text-white" : "text-slate-300 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
        <Logo src={logo} name={companyName} />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={navLinkClass("/")}>
            Home
          </Link>

          <div ref={sectorRef} className="relative">
            <button
              type="button"
              onClick={() => setSectorOpen((v) => !v)}
              aria-expanded={sectorOpen}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                isActive("/trade-sectors") || isActive("/sectors") ? "bg-white/[0.06] text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Trade Sectors
              <ChevronDown className={`h-3.5 w-3.5 transition ${sectorOpen ? "rotate-180" : ""}`} />
            </button>
            {sectorOpen && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-[280px] overflow-hidden rounded-xl border border-vx-border bg-ink-850 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
                  <Link
                    href="/trade-sectors"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-vx-muted"
                  >
                    <Layers className="h-4 w-4 text-vx-primary" /> All trade sectors
                  </Link>
                  <div className="my-1 h-px bg-white/[0.06]" />
                  {(sectors.length ? sectors : []).map((s) => (
                    <Link
                      key={s.slug}
                      href={`/sectors/${s.slug}`}
                      className="block rounded-lg px-3 py-2 text-[13px] text-slate-300 transition hover:bg-vx-muted hover:text-white"
                    >
                      {s.name}
                    </Link>
                  ))}
                  {!sectors.length && (
                    <Link href="/trade-sectors" className="block rounded-lg px-3 py-2 text-[13px] text-slate-400 hover:text-white">
                      Browse sectors
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          <Link href="/plans" aria-current={isActive("/plans") ? "page" : undefined} className={navLinkClass("/plans")}>
            Explore Plans
          </Link>
          <Link href="/blog" aria-current={isActive("/blog") ? "page" : undefined} className={navLinkClass("/blog")}>
            Blog
          </Link>
          <Link href="/faqs" aria-current={isActive("/faqs") ? "page" : undefined} className={navLinkClass("/faqs")}>
            FAQs
          </Link>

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
                <div className="w-56 overflow-hidden rounded-xl border border-vx-border bg-ink-850 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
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

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeSwitcher />
          <LanguageSwitcher variant="icon" />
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
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-white/[0.06] bg-ink-950/97 px-5 py-4 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {[
              { href: "/", label: "Home" },
              { href: "/trade-sectors", label: "Trade Sectors" },
              { href: "/plans", label: "Explore Plans" },
              { href: "/blog", label: "Blog" },
              { href: "/faqs", label: "FAQs" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}

            {sectors.length > 0 && (
              <>
                <p className="mt-3 px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Sector pages
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {sectors.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/sectors/${s.slug}`}
                      className="rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
                    >
                      {s.name}
                    </Link>
                  ))}
                </div>
              </>
            )}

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

          <div className="mt-4 border-t border-white/[0.06] pt-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-400">Theme</span>
                <ThemeSwitcher />
              </div>
              <div className="flex items-center gap-2.5" data-no-translate>
                <span className="text-xs font-semibold text-slate-400">Language</span>
                <LanguageSwitcher variant="icon" placement="up" />
              </div>
            </div>
          </div>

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
