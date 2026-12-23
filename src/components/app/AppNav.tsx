"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Bot,
  CreditCard,
  Gift,
  LayoutDashboard,
  LogOut,
  CandlestickChart,
  PieChart,
  Receipt,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/Logo";

const NAV = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/trade", label: "Trade", icon: CandlestickChart },
  { href: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/app/bots", label: "AI Bots", icon: Bot },
  { href: "/app/deposits", label: "Deposits", icon: CreditCard },
  { href: "/app/withdrawals", label: "Withdrawals", icon: Wallet },
  { href: "/app/transactions", label: "Transactions", icon: Receipt },
  { href: "/app/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/app/referrals", label: "Referrals", icon: Gift },
  { href: "/app/profile", label: "Profile", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(href + "/");
}

export function AppNav({
  name,
  username,
  balance,
  role,
}: {
  name: string;
  username: string;
  balance: number;
  role: string;
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-ink-950/90 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center border-b border-white/5 px-5">
          <Logo href="/app" />
        </div>

        <div className="mx-4 mt-4 rounded-2xl border border-neon-violet/25 bg-gradient-to-br from-neon-violet/15 to-transparent p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Available balance</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">
            ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neon-violet/25 text-[10px] font-bold text-white">
              {name.slice(0, 1).toUpperCase()}
            </span>
            <span className="truncate">@{username}</span>
          </div>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-gradient-to-r from-neon-violet/25 to-neon-cyan/10 font-semibold text-white shadow-[inset_0_0_0_1px_rgba(168,85,247,0.35)]"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className={`h-4 w-4 ${active ? "text-neon-violet" : ""}`} />
                {item.label}
              </Link>
            );
          })}
          {role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-xl border border-neon-amber/25 bg-neon-amber/10 px-3 py-2.5 text-sm font-semibold text-neon-amber transition hover:bg-neon-amber/15"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Panel
            </Link>
          )}
        </nav>

        <div className="border-t border-white/5 p-3">
          <form action={logoutAction}>
            <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition hover:bg-neon-red/10 hover:text-neon-red">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/90 backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo href="/app" />
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-neon-lime">
              ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <form action={logoutAction}>
              <button type="submit" aria-label="Sign out" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${
                  active ? "bg-neon-violet/20 text-white" : "text-slate-400"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" /> {item.label}
              </Link>
            );
          })}
          {role === "admin" && (
            <Link href="/admin" className="flex shrink-0 items-center gap-1.5 rounded-lg bg-neon-amber/10 px-3 py-1.5 text-xs text-neon-amber">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
