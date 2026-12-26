"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Layers, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { DEFAULT_FRONTEND_MENU } from "@/lib/menu-defaults";
import { visibleMenu, type MenuNode } from "@/lib/menu-types";

export type NavSector = { slug: string; name: string };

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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menu, setMenu] = useState<MenuNode[]>(DEFAULT_FRONTEND_MENU);
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);

  // Menu is managed from Admin -> Menu Settings; falls back to the built-in defaults.
  useEffect(() => {
    let alive = true;
    fetch("/api/menu?location=frontend", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { items?: MenuNode[] } | null) => {
        if (!alive || !data || !Array.isArray(data.items)) return;
        if (data.items.length) setMenu(data.items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setOpenMenuId(null);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (navRef.current && !navRef.current.contains(t)) setOpenMenuId(null);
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

  const items = visibleMenu(menu);
  const showSectors = sectors.length > 0 && items.some((item) => item.href === "/trade-sectors");

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
        <Logo src={logo} name={companyName} showName={false} />

        <nav ref={navRef} className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {items.map((item) => {
            const sectorItem = item.href === "/trade-sectors";
            const children = item.children ?? [];
            const hasDropdown = children.length > 0 || (sectorItem && sectors.length > 0);

            if (!hasDropdown) {
              return (
                <Link key={item.id} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={navLinkClass(item.href)}>
                  {item.label}
                </Link>
              );
            }

            const isOpen = openMenuId === item.id;
            return (
              <div key={item.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenuId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                    isActive(item.href) || (sectorItem && isActive("/sectors"))
                      ? "bg-white/[0.06] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {item.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && (
                  <div className="absolute left-0 top-full pt-2">
                    {children.length > 0 ? (
                      <div className="w-56 overflow-hidden rounded-xl border border-vx-border bg-ink-850 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            href={child.href}
                            className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-vx-muted hover:text-white"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="w-[280px] overflow-hidden rounded-xl border border-vx-border bg-ink-850 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
                        <Link
                          href="/trade-sectors"
                          className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-vx-muted"
                        >
                          <Layers className="h-4 w-4 text-vx-primary" /> All trade sectors
                        </Link>
                        <div className="my-1 h-px bg-white/[0.06]" />
                        {sectors.map((s) => (
                          <Link
                            key={s.slug}
                            href={`/sectors/${s.slug}`}
                            className="block rounded-lg px-3 py-2 text-[13px] text-slate-300 transition hover:bg-vx-muted hover:text-white"
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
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
            {items.map((item) =>
              item.children?.length ? (
                <div key={item.id} className="mt-3 first:mt-0">
                  <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {item.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.id}
                        href={child.href}
                        className="rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ),
            )}

            {showSectors && (
              <div className="mt-3">
                <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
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
              </div>
            )}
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
