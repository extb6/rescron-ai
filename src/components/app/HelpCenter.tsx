"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  LifeBuoy,
  MessageSquare,
  RotateCcw,
  Send,
} from "lucide-react";
import { createTicketAction, type ActionState } from "@/app/actions/notifications";
import { dateTime } from "@/lib/format";

type Ticket = {
  id: number;
  subject: string;
  category: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
};

const FAQ = [
  {
    q: "How do I fund my account?",
    a: "Open Deposits from the sidebar, choose a method (USDT, BTC, ETH or USDC), enter the amount and send the exact total to the generated address. Once approved, your balance is credited and a notification and email are sent.",
  },
  {
    q: "How does multi-asset margin trading work?",
    a: "Choose any of the 40+ markets in the Trade terminal, select Long or Short, set leverage and margin, and review the notional, fee and liquidation price before submitting. Isolated margin means each position's risk is capped at its own margin.",
  },
  {
    q: "When do SpotGride Bot profits accrue?",
    a: "Each active bot pays out once every 24 hours between its listed daily min/max. When the cycle ends, your original capital is returned to your available balance. Every payout creates a notification and a transaction record.",
  },
  {
    q: "How do I change my password or notification settings?",
    a: "Open Settings from the sidebar submenu. The Security tab handles password changes, while Notifications and Preferences let you control alerts, currency, timezone and dashboard density.",
  },
  {
    q: "What are the trading fees and leverage limits?",
    a: "Fees are shown in the order ticket before you confirm. Leverage caps depend on asset class: bonds up to 3x, stocks and ETFs up to 5x, and other markets up to their listed maximum.",
  },
];

export function HelpCenter({ tickets, supportEmail }: { tickets: Ticket[]; supportEmail: string }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [state, action, pending] = useActionState<ActionState, FormData>(createTicketAction, {});

  return (
    <div className="space-y-6">
      <section className="neon-card">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <MessageSquare className="h-4 w-4 text-brand-bright" /> Open a support ticket
        </h2>
        <form action={action} className="mt-4 space-y-3.5">
          <label className="block">
            <span className="label">Subject</span>
            <input name="subject" required className="input" placeholder="e.g. Deposit not credited" />
          </label>
          <label className="block">
            <span className="label">Category</span>
            <select name="category" className="input">
              <option value="general">General enquiry</option>
              <option value="deposits">Deposits</option>
              <option value="withdrawals">Withdrawals</option>
              <option value="trading">Trading</option>
              <option value="account">Account &amp; KYC</option>
              <option value="technical">Technical issue</option>
            </select>
          </label>
          <label className="block">
            <span className="label">Message</span>
            <textarea name="message" required rows={4} className="input" placeholder="Describe the issue with as much detail as possible..." />
          </label>
          <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
            <Send className="h-3.5 w-3.5" /> {pending ? "Submitting…" : "Submit ticket"}
          </button>
          {state.error && <p className="flex items-center gap-1.5 text-xs text-neon-red"><AlertCircle className="h-3.5 w-3.5" /> {state.error}</p>}
          {state.success && <p className="flex items-center gap-1.5 text-xs text-neon-lime"><CheckCircle2 className="h-3.5 w-3.5" /> {state.success}</p>}
        </form>
      </section>

      <section className="neon-card">
        <h2 className="text-sm font-semibold text-white">Your tickets</h2>
        {tickets.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No tickets yet. Submit one above and we&apos;ll be right with you.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-white/10 bg-black/25 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">#{t.id} · {t.subject}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      {t.category} · {dateTime(t.created_at)}
                    </p>
                  </div>
                  <span className={`badge ${t.status === "closed" ? "border-white/10 bg-white/5 text-slate-400" : t.status === "replied" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-neon-amber/30 bg-neon-amber/10 text-neon-amber"}`}>
                    {t.status}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{t.message}</p>
                {t.admin_reply && (
                  <div className="mt-3 rounded-lg border border-brand/25 bg-brand/10 px-3.5 py-3">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-brand-bright">Support reply</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{t.admin_reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <Link
        href="/app/recovery"
        className="neon-card flex flex-col items-start justify-between gap-4 border-neon-amber/25 bg-gradient-to-r from-neon-amber/[0.08] via-ink-900 to-ink-900 p-5 transition hover:border-neon-amber/45 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-neon-amber/30 bg-neon-amber/10 text-neon-amber">
            <RotateCcw className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Lost funds? Submit a fund recovery request</p>
            <p className="mt-1 text-xs text-slate-400">Track every step from review to cloud data mining and settlement.</p>
          </div>
        </div>
        <span className="btn-primary shrink-0 px-4 py-2.5 text-xs">Open Fund Recovery</span>
      </Link>

      <div className="neon-card flex flex-col gap-4 border-brand/20 bg-gradient-to-r from-brand/10 via-ink-900 to-ink-900 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand/30 bg-brand/15 text-brand-bright">
            <LifeBuoy className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-white">Need a hand?</h2>
            <p className="mt-1 text-xs text-slate-400">
              Browse the answers below or open a support ticket. Our team replies directly to your notifications.
            </p>
          </div>
        </div>
        <a href={`mailto:${supportEmail}`} className="btn-ghost shrink-0 px-4 py-2 text-xs">
          {supportEmail}
        </a>
      </div>

      <section className="neon-card">
        <h2 className="text-sm font-semibold text-white">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-white/[0.06]">
          {FAQ.map((item, i) => (
            <div key={item.q} className="py-3">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-slate-200 transition hover:text-white"
              >
                {item.q}
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{item.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
