"use client";

import { useState } from "react";
import {
  EMAIL_EVENTS,
  WELCOME_ABOUT,
  WELCOME_FEATURES,
  WELCOME_STEPS,
  renderEmailHtml,
  sampleReferralPromo,
  type EmailEvent,
} from "@/lib/email-templates";

const SAMPLE_DETAILS = [
  { label: "Reference", value: "DEP8K2M9XQ" },
  { label: "Amount", value: "$1,250.00" },
  { label: "Method", value: "USDT TRC20" },
];

const SAMPLE_PLANS = [
  { id: 34, name: "Cash & Savings Starter", sector: "Cash & Savings", amount: "$50.00 – $999.00", daily: "0.8–1.6%", duration: 30, payout: "Daily payouts", href: "/plans?plan=34#plan-34" },
  { id: 1, name: "Stocks & ETFs Starter", sector: "Stocks & ETFs", amount: "$100.00 – $999.00", daily: "1.2–2.4%", duration: 30, payout: "Daily payouts", href: "/plans?plan=1#plan-1" },
  { id: 4, name: "Crypto Assets Starter", sector: "Crypto Assets", amount: "$100.00 – $999.00", daily: "1.4–2.6%", duration: 30, payout: "Daily payouts", href: "/plans?plan=4#plan-4" },
  { id: 7, name: "Fixed Income Starter", sector: "Fixed Income", amount: "$100.00 – $999.00", daily: "1.1–2.2%", duration: 30, payout: "Daily payouts", href: "/plans?plan=7#plan-7" },
];

export function EmailTemplateGallery({ baseUrl }: { baseUrl: string }) {
  const events = Object.keys(EMAIL_EVENTS) as EmailEvent[];
  const [selected, setSelected] = useState<EmailEvent>("welcome");
  const meta = EMAIL_EVENTS[selected];
  const isWelcome = selected === "welcome";
  const samplePromo = sampleReferralPromo(baseUrl);
  const html = renderEmailHtml({
    event: selected,
    baseUrl,
    name: "Alex Morgan",
    message: isWelcome ? undefined : "This is a preview of the branded email delivered for this event.",
    details: isWelcome
      ? [{ label: "Username", value: "@alexmorgan" }, { label: "Referral code", value: "VX7K2M9Q" }]
      : SAMPLE_DETAILS,
    about: isWelcome ? WELCOME_ABOUT : undefined,
    features: isWelcome ? WELCOME_FEATURES : undefined,
    steps: isWelcome ? WELCOME_STEPS : undefined,
    plans: isWelcome ? SAMPLE_PLANS : undefined,
    referral: meta.internal ? null : { ...samplePromo, progress: selected.startsWith("referral_") ? samplePromo.progress : undefined },
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
      <div className="max-h-[680px] space-y-1 overflow-y-auto pr-1">
        {events.map((ev) => (
          <button
            key={ev}
            type="button"
            onClick={() => setSelected(ev)}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
              selected === ev
                ? "border-brand/50 bg-brand/15 font-semibold text-brand-bright"
                : "border-white/10 bg-black/20 text-slate-400 hover:text-white"
            }`}
          >
            <span className="truncate">{EMAIL_EVENTS[ev].label}</span>
            <span className="ml-2 font-mono text-[9px] text-slate-500">{EMAIL_EVENTS[ev].category}</span>
          </button>
        ))}
      </div>
      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-ink-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
          <p className="font-mono text-[11px] text-slate-400">{meta.label} · {meta.category}</p>
          <span className="badge border-brand/30 bg-brand/10 text-brand-bright">Logo header · referral banner</span>
        </div>
        <iframe
          key={selected}
          title={`${meta.label} email preview`}
          srcDoc={html}
          className="h-[760px] w-full border-0 bg-ink-950"
        />
      </div>
    </div>
  );
}
