"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bell, Bot, Check, CheckCheck, CircleDollarSign, LifeBuoy, Megaphone, ShieldCheck, Wallet, X } from "lucide-react";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notifications";
import type { AppNotification } from "@/lib/notify";
import { timeAgo } from "@/lib/format";

function iconFor(kind: string) {
  switch (kind) {
    case "trade": return CircleDollarSign;
    case "wallet": return Wallet;
    case "bot": return Bot;
    case "security": return ShieldCheck;
    case "support": return LifeBuoy;
    case "announcement": return Megaphone;
    default: return Bell;
  }
}

function colorFor(kind: string) {
  switch (kind) {
    case "trade": return "border-brand/30 bg-brand/15 text-brand-bright";
    case "wallet": return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
    case "bot": return "border-neon-violet/30 bg-neon-violet/10 text-neon-violet";
    case "security": return "border-neon-red/30 bg-neon-red/10 text-neon-red";
    case "support": return "border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan";
    case "announcement": return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
    default: return "border-white/10 bg-white/5 text-slate-300";
  }
}

const FILTERS = ["All", "Unread", "Trade", "Wallet", "Bot", "Account", "System"] as const;

export function NotificationsCenter({ initial }: { initial: AppNotification[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<string>("All");
  const [selected, setSelected] = useState<AppNotification | null>(null);
  const unread = items.filter((n) => !n.read_at).length;

  function open(n: AppNotification) {
    setSelected(n);
    if (!n.read_at) {
      setItems((list) => list.map((i) => (i.id === n.id ? { ...i, read_at: new Date().toISOString() } : i)));
      markNotificationReadAction(n.id).catch(() => {});
    }
  }

  function markAll() {
    setItems((list) => list.map((i) => ({ ...i, read_at: i.read_at ?? new Date().toISOString() })));
    markAllNotificationsReadAction().catch(() => {});
  }

  const visible = items.filter((n) => {
    if (filter === "All") return true;
    if (filter === "Unread") return !n.read_at;
    if (filter === "Trade") return n.kind === "trade";
    if (filter === "Wallet") return n.kind === "wallet";
    if (filter === "Bot") return n.kind === "bot";
    if (filter === "Account") return n.kind === "account" || n.kind === "security" || n.kind === "support";
    return n.kind === "system" || n.kind === "announcement";
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === f
                  ? "bg-brand/20 text-brand-bright shadow-[inset_0_0_0_1px_rgba(91,168,255,0.3)]"
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              {f}{f === "Unread" && unread > 0 ? ` (${unread})` : ""}
            </button>
          ))}
        </div>
        {unread > 0 && (
          <button type="button" onClick={markAll} className="btn-ghost px-3 py-1.5 text-xs">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </div>

      <div className="neon-card overflow-hidden">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Bell className="h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">No notifications in this view</p>
            <p className="mt-1 text-xs text-slate-500">Events like trades, deposits, bots and account updates appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {visible.map((n) => {
              const Icon = iconFor(n.kind);
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => open(n)}
                  className={`flex w-full items-start gap-3.5 px-4 py-4 text-left transition hover:bg-white/[0.03] sm:px-5 ${
                    !n.read_at ? "bg-brand/[0.05]" : ""
                  }`}
                >
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${colorFor(n.kind)}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{n.title}</span>
                      {!n.read_at && <span className="h-2 w-2 rounded-full bg-brand-bright" />}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-400">{n.body}</span>
                    <span className="mt-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-600">
                      <span>{n.kind}</span>
                      <span>·</span>
                      <span suppressHydrationWarning>{timeAgo(n.created_at)}</span>
                    </span>
                  </span>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-600" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button type="button" aria-label="Close" onClick={() => setSelected(null)} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-panel">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${colorFor(selected.kind)}`}>
                  {(() => { const Icon = iconFor(selected.kind); return <Icon className="h-5 w-5" />; })()}
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">{selected.kind}</p>
                  <h3 className="mt-0.5 text-base font-semibold text-white">{selected.title}</h3>
                </div>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-5">
              <p className="text-sm leading-relaxed text-slate-300">{selected.body}</p>
              <p className="mt-4 font-mono text-[11px] text-slate-500" suppressHydrationWarning>
                {new Date(selected.created_at).toLocaleString("en-US", {
                  month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit",
                })}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.02] px-5 py-3.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-neon-lime"><Check className="h-3.5 w-3.5" /> Read</span>
              <div className="flex gap-2">
                {selected.link && (
                  <Link href={selected.link} onClick={() => setSelected(null)} className="btn-primary px-4 py-2 text-xs">
                    Open page <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button type="button" onClick={() => setSelected(null)} className="btn-ghost px-4 py-2 text-xs">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
