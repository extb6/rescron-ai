"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "AI Portfolios" },
  { href: "#how", label: "How it works" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ loggedIn = false, isAdmin = false }: { loggedIn?: boolean; isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-slate-300 transition hover:text-white hover:[text-shadow:0_0_18px_rgba(168,85,247,0.8)]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loggedIn ? (
            <Link href={isAdmin ? "/admin" : "/app"} className="btn-primary px-4 py-2.5">
              Open Dashboard <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-slate-300 transition hover:text-white">
                Sign In
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2.5">
                Get Started <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-200 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-ink-950/95 px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-white/5 pt-3">
            {loggedIn ? (
              <Link href={isAdmin ? "/admin" : "/app"} className="btn-primary w-full">
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost w-full">
                  Sign In
                </Link>
                <Link href="/register" className="btn-primary w-full">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
