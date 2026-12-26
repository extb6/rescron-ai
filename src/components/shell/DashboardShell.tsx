"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  ExternalLink,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  Menu,
  ShieldCheck,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notifications";
import type { AppNotification } from "@/lib/notify";
import { money, timeAgo } from "@/lib/format";
import { DEFAULT_ADMIN_MENU, DEFAULT_ADMIN_MOBILE_NAV, DEFAULT_USER_MENU, DEFAULT_USER_MOBILE_NAV } from "@/lib/menu-defaults";
import { menuIcon } from "@/lib/menu-icons";
import { visibleMenu, type MenuNode } from "@/lib/menu-types";
import { MobileTabBar } from "./MobileTabBar";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";

function isActive(pathname: string, href: string) {
  const clean = href.split("?")[0];
  if (clean === "/app" || clean === "/admin") return pathname === clean;
  return pathname === clean || pathname.startsWith(clean + "/");
}

function kindIcon(kind: string) {
  switch (kind) {
    case "trade":
      return CircleDollarSign;
    case "wallet":
      return Wallet;
    case "bot":
      return Bot;
    case "security":
      return ShieldCheck;
    case "support":
      return LifeBuoy;
    case "announcement":
      return Megaphone;
    default:
      return Bell;
  }
}

function kindColor(kind: string) {
  switch (kind) {
    case "trade":
      return "border-brand/30 bg-brand/15 text-brand-bright";
    case "wallet":
      return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
    case "bot":
      return "border-neon-violet/30 bg-neon-violet/10 text-neon-violet";
    case "security":
      return "border-neon-red/30 bg-neon-red/10 text-neon-red";
    case "support":
      return "border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan";
    case "announcement":
      return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
    default:
      return "border-white/10 bg-white/5 text-slate-300";
  }
}

export function DashboardShell({
  mode,
  name,
  username,
  email,
  role,
  balance = 0,
  platformBalance = 0,
  pendingCount = 0,
  initialNotifications,
  initialUnread,
  announcement = "",
  logo,
  companyName = "VornexChain",
  avatar = "",
  nav: navProp,
  mobileNav: mobileNavProp,
}: {
  mode: "user" | "admin";
  name: string;
  username: string;
  email: string;
  role: string;
  balance?: number;
  platformBalance?: number;
  pendingCount?: number;
  initialNotifications: AppNotification[];
  initialUnread: number;
  announcement?: string;
  logo?: string;
  companyName?: string;
  avatar?: string | null;
  nav?: MenuNode[];
  mobileNav?: MenuNode[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<AppNotification | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [unread, setUnread] = useState(initialUnread);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const isAdminMode = mode === "admin";
  const nav = visibleMenu(navProp ?? (isAdminMode ? DEFAULT_ADMIN_MENU : DEFAULT_USER_MENU));
  const mobileNav = visibleMenu(mobileNavProp ?? (isAdminMode ? DEFAULT_ADMIN_MOBILE_NAV : DEFAULT_USER_MOBILE_NAV));
  const homeHref = isAdminMode ? "/admin" : "/app";
  const brandLogo = logo || (isAdminMode ? "/images/logo.png" : "/icon.png");

  // Close popovers on route change and auto-open the active submenu group.
  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
    const next: Record<string, boolean> = {};
    for (const item of nav) {
      if (!item.children?.length) continue;
      const clean = item.href.split("?")[0];
      if (pathname === clean || pathname.startsWith(clean + "/")) next[item.id] = true;
    }
    if (Object.keys(next).length) setOpenGroups((prev) => ({ ...prev, ...next }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    function onPointer(e: MouseEvent) {
      const target = e.target as Node;
      if (notifOpen && !bellRef.current?.contains(target) && !notifPanelRef.current?.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setSelected(null);
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [notifOpen]);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { notifications?: AppNotification[]; unread?: number };
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (typeof data.unread === "number") setUnread(data.unread);
    } catch {
      /* keep last snapshot */
    }
  }, []);

  useEffect(() => {
    if (!isAdminMode) return;
    const id = setInterval(refreshNotifications, 20_000);
    return () => clearInterval(id);
  }, [isAdminMode, refreshNotifications]);

  function openNotification(n: AppNotification) {
    setSelected(n);
    setNotifOpen(false);
    if (!n.read_at) {
      setUnread((v) => Math.max(0, v - 1));
      setNotifications((list) => list.map((item) => (item.id === n.id ? { ...item, read_at: new Date().toISOString() } : item)));
      markNotificationReadAction(n.id).catch(() => {});
    }
  }

  function markAllRead() {
    setUnread(0);
    setNotifications((list) => list.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })));
    markAllNotificationsReadAction().catch(() => {});
  }

  function subIsActive(href: string) {
    const [clean, query] = href.split("?");
    if (query) {
      if (pathname !== clean) return false;
      const tab = new URLSearchParams(query).get("tab");
      const current = searchParams.get("tab") || "profile";
      return current === tab;
    }
    return isActive(pathname, clean);
  }

  function renderNavItem(item: MenuNode) {
    const Icon = menuIcon(item.icon);
    const children = item.children ?? [];
    const clean = item.href.split("?")[0];
    const active = children.length
      ? pathname === clean || pathname.startsWith(clean + "/") || children.some((s) => subIsActive(s.href))
      : isActive(pathname, item.href);
    const open = Boolean(openGroups[item.id]);

    if (children.length) {
      return (
        <div key={item.id} className="pb-0.5">
          <button
            type="button"
            onClick={() => setOpenGroups((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
            aria-expanded={open}
            className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
              active ? "text-white" : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <Icon
              className={`h-[19px] w-[19px] shrink-0 transition-colors duration-200 ${
                active ? "text-brand-bright" : "text-slate-400 group-hover:text-slate-100"
              }`}
            />
            <span className="flex-1 text-left tracking-[-0.01em]">{item.label}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                open ? "rotate-180 text-slate-300" : "text-slate-500 group-hover:text-slate-300"
              }`}
            />
          </button>
          <div
            className={`grid transition-all duration-300 ease-out ${
              open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="relative ml-[22px] mt-0.5 space-y-0.5 border-l border-white/10 pb-1 pl-4">
                {children.map((sub) => {
                  const subActive = subIsActive(sub.href);
                  return (
                    <Link
                      key={sub.id}
                      href={sub.href}
                      aria-current={subActive ? "page" : undefined}
                      className={`group/sub flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-all duration-200 ${
                        subActive
                          ? "bg-gradient-to-r from-brand/25 via-brand/10 to-transparent font-semibold text-white"
                          : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all duration-200 ${
                          subActive
                            ? "bg-brand-bright shadow-[0_0_8px_rgba(91,168,255,0.9)]"
                            : "bg-slate-600 group-hover/sub:bg-slate-300"
                        }`}
                      />
                      <span className="truncate">{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
          active
            ? "bg-gradient-to-r from-brand via-[#5b7cff] to-neon-violet text-white shadow-[0_16px_38px_-16px_rgba(91,140,255,0.9)]"
            : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
        }`}
      >
        <Icon
          className={`h-[19px] w-[19px] shrink-0 transition-colors duration-200 ${
            active ? "text-white" : "text-slate-400 group-hover:text-slate-100"
          }`}
        />
        <span className="truncate tracking-[-0.01em]">{item.label}</span>
      </Link>
    );
  }

  const profileItems = [
    { href: homeHref, label: isAdminMode ? "Admin overview" : "Dashboard", icon: LayoutDashboard },
    { href: "/app/settings?tab=profile", label: "Profile & settings", icon: UserRound },
    { href: "/app/settings?tab=security", label: "Security", icon: ShieldCheck },
    ...(isAdminMode ? [{ href: "/app/notifications", label: "Notifications", icon: Bell }] : []),
    { href: "/app/help", label: "Help & support", icon: LifeBuoy },
  ];

  return (
    <>
      {/* Sticky top navbar */}
      <header className="dash-shell-header sticky top-0 z-50 border-b border-white/[0.07] backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4 sm:px-6">
          <Link href={homeHref} aria-label={`${companyName} dashboard`} className="inline-flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60">
            <img
              src={brandLogo}
              alt={isAdminMode ? companyName : ""}
              aria-hidden={!isAdminMode}
              className={
                isAdminMode
                  ? "h-8 w-8 rounded-lg object-contain sm:h-9 sm:w-9"
                  : "h-7 w-7 object-contain sm:h-8 sm:w-8"
              }
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <ThemeSwitcher />
            {!isAdminMode && <LanguageSwitcher variant="icon" />}

            {/* Notification bell (admin only) */}
            {isAdminMode && (
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setProfileOpen(false);
                  }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-brand/40 hover:text-white"
                >
                  <Bell className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-white shadow-[0_0_12px_rgba(59,140,255,0.8)]">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                aria-label="Account menu"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500 to-brand text-xs font-bold text-white shadow-[0_0_18px_-4px_rgba(139,92,246,0.8)] transition hover:border-violet-300/60"
              >
                {avatar ? (
                  <img src={avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  name.slice(0, 1).toUpperCase()
                )}
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-panel">
                  <div className="border-b border-white/[0.07] px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500 to-brand text-sm font-bold text-white">
                        {avatar ? (
                          <img src={avatar} alt="" className="h-full w-full object-cover" />
                        ) : (
                          name.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{name}</p>
                        <p className="truncate font-mono text-[10px] text-slate-500">@{username}</p>
                      </div>
                    </div>
                    <p className="mt-2 truncate text-[11px] text-slate-400">{email}</p>
                    {mode === "user" && (
                      <p className="mt-2 rounded-lg border border-brand/20 bg-brand/10 px-2.5 py-1.5 font-mono text-[11px] text-brand-bright">
                        {money(balance)} available
                      </p>
                    )}
                  </div>
                  <div className="p-1.5">
                    {profileItems.map((item) => (
                      <Link
                        key={item.label + item.href}
                        href={item.href}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
                      >
                        <item.icon className="h-3.5 w-3.5 text-slate-500" /> {item.label}
                      </Link>
                    ))}
                    {isAdminMode && role === "admin" && (
                      <Link
                        href="/app"
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-neon-amber transition hover:bg-neon-amber/10"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> User dashboard
                      </Link>
                    )}
                    <Link
                      href="/"
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-slate-500" /> View website
                    </Link>
                  </div>
                  <div className="border-t border-white/[0.07] p-1.5">
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-neon-red transition hover:bg-neon-red/10"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Log out
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {/* Toggle menu button (rightmost) */}
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={drawerOpen}
              onClick={() => {
                setDrawerOpen((v) => !v);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-200 transition hover:border-brand/40 hover:text-white"
            >
              {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Centered notification dropdown — admin only */}
        {isAdminMode && notifOpen && (
          <div
            ref={notifPanelRef}
            className="absolute left-1/2 top-full z-[70] mt-2 w-[380px] max-w-[calc(100vw-20px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/15 bg-ink-900/95 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.95),0_0_40px_-16px_rgba(59,140,255,0.45)] backdrop-blur-xl"
          >
            <span className="pointer-events-none absolute right-6 top-[-6px] h-3 w-3 rotate-45 border-l border-t border-white/15 bg-ink-900" />
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-gradient-to-r from-brand/10 via-transparent to-transparent px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">Notifications</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">{unread} unread</p>
              </div>
              <div className="flex items-center gap-1">
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    title="Mark all read"
                    className="flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] text-brand-bright transition hover:bg-brand/10"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all
                  </button>
                )}
              </div>
            </div>
            <div className="max-h-[min(60vh,360px)] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                  <Bell className="h-7 w-7 text-slate-600" />
                  <p className="mt-3 text-sm text-slate-400">You&apos;re all caught up</p>
                  <p className="mt-1 text-xs text-slate-500">Important account updates will appear here.</p>
                </div>
              ) : (
                notifications.slice(0, 12).map((n) => {
                  const Icon = kindIcon(n.kind);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openNotification(n)}
                      className={`flex w-full items-start gap-3 border-b border-white/[0.04] px-4 py-3 text-left transition last:border-0 hover:bg-white/[0.04] ${
                        !n.read_at ? "bg-brand/[0.055]" : ""
                      }`}
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${kindColor(n.kind)}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-xs font-semibold text-white">{n.title}</span>
                          {!n.read_at && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-bright" />}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-slate-400">{n.body}</span>
                        <span className="mt-1 block font-mono text-[10px] text-slate-600" suppressHydrationWarning>
                          {timeAgo(n.created_at)}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
            <Link
              href="/admin/notifications"
              onClick={() => setNotifOpen(false)}
              className="flex items-center justify-center gap-1.5 border-t border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-xs font-semibold text-brand-bright transition hover:bg-brand/10"
            >
              View all notifications <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Announcement strip (controlled from admin) */}
        {announcement && !bannerDismissed && (
          <div className="flex items-center gap-2 border-t border-neon-amber/20 bg-neon-amber/[0.08] px-4 py-2 text-xs text-neon-amber sm:px-6">
            <Megaphone className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 truncate">{announcement}</span>
            <button type="button" aria-label="Dismiss announcement" onClick={() => setBannerDismissed(true)} className="rounded p-0.5 hover:bg-white/10">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* Popout sidebar drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="dash-sidebar absolute inset-y-0 left-0 flex w-[300px] max-w-[88vw] flex-col overflow-hidden border-r border-white/10 bg-ink-950 shadow-panel">
            {/* Enhanced decorative background */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-brand/25 blur-[90px]" />
              <div className="absolute -right-24 top-1/3 h-56 w-56 rounded-full bg-neon-violet/20 blur-[90px]" />
              <div className="absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-neon-cyan/10 blur-[100px]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.045)_1px,transparent_0)] bg-[size:22px_22px] opacity-60" />
            </div>

            <div className="relative flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] px-4">
              <Link href={homeHref} className="inline-flex items-center gap-2.5">
                <img
                  src={brandLogo}
                  alt={isAdminMode ? companyName : ""}
                  aria-hidden={!isAdminMode}
                  className={
                    isAdminMode
                      ? "h-8 w-8 rounded-lg object-contain"
                      : "h-7 w-7 object-contain"
                  }
                />
              </Link>
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Balance / quick summary card — user dashboard only (admin follows the reference sidebar) */}
            {!isAdminMode && (
              <div className="relative mx-3 mt-3 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/15 via-ink-900/90 to-ink-900/90 p-4 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">Available balance</p>
                <p className="mt-1 font-mono text-2xl font-bold text-white num">{money(balance)}</p>
                <div className="mt-3 flex gap-2">
                  <Link href="/app/deposits" className="btn-primary flex-1 px-2 py-1.5 text-[11px]">
                    Deposit
                  </Link>
                  <Link href="/app/withdrawals" className="btn-ghost flex-1 px-2 py-1.5 text-[11px]">
                    Withdraw
                  </Link>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-brand/25 text-[10px] font-bold text-white">
                    {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate">@{username}</span>
                  {role === "admin" && <ShieldCheck className="ml-auto h-3.5 w-3.5 text-neon-amber" />}
                </div>
              </div>
            )}

            <nav className={`relative flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 ${isAdminMode ? "mt-4" : "mt-3"}`}>
              {nav.map((item) => renderNavItem(item))}
            </nav>

            <div className="relative border-t border-white/[0.07] p-3">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.05] px-3 py-3 text-sm font-semibold text-slate-200 transition hover:border-neon-red/30 hover:bg-neon-red/10 hover:text-neon-red"
                >
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Notification detail popup */}
      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button type="button" aria-label="Close notification" onClick={() => setSelected(null)} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-panel">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${kindColor(selected.kind)}`}>
                  {(() => {
                    const Icon = kindIcon(selected.kind);
                    return <Icon className="h-5 w-5" />;
                  })()}
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">{selected.kind}</p>
                  <h3 className="mt-0.5 text-base font-semibold text-white">{selected.title}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-5">
              <p className="text-sm leading-relaxed text-slate-300">{selected.body}</p>
              <p className="mt-4 font-mono text-[11px] text-slate-500" suppressHydrationWarning>
                {new Date(selected.created_at).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] bg-white/[0.02] px-5 py-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-neon-lime">
                <Check className="h-3.5 w-3.5" /> Read
              </span>
              <div className="flex items-center gap-2">
                {selected.link && (
                  <Link href={selected.link} onClick={() => setSelected(null)} className="btn-primary px-4 py-2 text-xs">
                    Open page <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button type="button" onClick={() => setSelected(null)} className="btn-ghost px-4 py-2 text-xs">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky mobile bottom navbar */}
      <MobileTabBar items={mobileNav} />
    </>
  );
}
