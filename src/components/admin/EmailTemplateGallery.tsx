"use client";

import { useState } from "react";
import { EMAIL_EVENTS, renderEmailHtml, type EmailEvent } from "@/lib/email-templates";

const SAMPLE_DETAILS = [
  { label: "Reference", value: "DEP8K2M9XQ" },
  { label: "Amount", value: "$1,250.00" },
  { label: "Method", value: "USDT TRC20" },
];

export function EmailTemplateGallery({ baseUrl }: { baseUrl: string }) {
  const events = Object.keys(EMAIL_EVENTS) as EmailEvent[];
  const [selected, setSelected] = useState<EmailEvent>("deposit_approved");
  const html = renderEmailHtml({
    event: selected,
    baseUrl,
    name: "Alex Morgan",
    message: "This is a preview of the branded email delivered for this event.",
    details: SAMPLE_DETAILS,
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
      <div className="max-h-[620px] space-y-1 overflow-y-auto pr-1">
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
      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#050812]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <p className="font-mono text-[11px] text-slate-400">{EMAIL_EVENTS[selected].label} · {EMAIL_EVENTS[selected].category}</p>
          <span className="badge border-brand/30 bg-brand/10 text-brand-bright">Logo centered · 168 × 36</span>
        </div>
        <iframe
          key={selected}
          title={`${EMAIL_EVENTS[selected].label} email preview`}
          srcDoc={html}
          className="h-[580px] w-full border-0 bg-[#050812]"
        />
      </div>
    </div>
  );
}
