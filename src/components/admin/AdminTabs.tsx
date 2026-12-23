"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CandlestickChart, LayoutDashboard, Settings, SlidersHorizontal } from "lucide-react";

const TABS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/trading", label: "Trading desk", icon: CandlestickChart },
  { href: "/admin/markets", label: "Markets", icon: SlidersHorizontal },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <div className="no-scrollbar flex gap-1 overflow-x-auto">
      {TABS.map((tab) => {
        const active = tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
              active
                ? "bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                : "text-slate-500 hover:text-slate-200"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" /> {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
