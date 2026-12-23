"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "VornexChain has completely transformed my trading experience. The Xchain AI consistently identifies profitable opportunities I would have missed. My portfolio has grown 340% in just 6 months.",
    name: "Michael Chen",
    role: "Professional Trader - Singapore",
    initials: "MC",
  },
  {
    quote:
      "The passive income from the Premium plan exceeded my expectations. Daily returns are consistent, and withdrawals are truly instant. Best investment platform I have used.",
    name: "Sarah Williams",
    role: "Investment Analyst - United Kingdom",
    initials: "SW",
  },
  {
    quote:
      "Started with the Basic plan to test the waters. Within weeks, I upgraded to Classic. The 24/7 support team is incredibly responsive and helpful.",
    name: "David Rodriguez",
    role: "Crypto Enthusiast - United States",
    initials: "DR",
  },
  {
    quote:
      "The virtual trading terminal is incredibly intuitive. I can execute trades seamlessly across forex and crypto futures. The 100x leverage is a game-changer.",
    name: "Emma Thompson",
    role: "Forex Trader - Australia",
    initials: "ET",
  },
  {
    quote:
      "I recommend VornexChain to all my clients seeking passive income. The regulatory compliance and transparent operations give me confidence in the platform.",
    name: "James Nakamura",
    role: "Financial Advisor - Japan",
    initials: "JN",
  },
  {
    quote:
      "The investment calculator helped me plan my strategy perfectly. Now earning consistent daily returns with the Bronze plan. Truly life-changing!",
    name: "Lisa Andersson",
    role: "Day Trader - Sweden",
    initials: "LA",
  },
];

const STATS = [
  ["4.9/5", "Average Rating"],
  ["50K+", "Active Users"],
  ["98%", "Satisfaction Rate"],
  ["$2B+", "Paid Out"],
];

export function Testimonials() {
  const [index, setIndex] = useState(0);

  const next = () => setIndex((i) => (i + 1) % TESTIMONIALS.length);
  const prev = () => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  const visible = [0, 1, 2].map((offset) => TESTIMONIALS[(index + offset) % TESTIMONIALS.length]);

  return (
    <div>
      <div className="relative">
        <div className="grid gap-5 md:grid-cols-3">
          {visible.map((t, i) => (
            <article
              key={`${t.name}-${i}`}
              className={`${i > 0 ? "hidden md:block" : ""} rounded-2xl border border-vx-border bg-[#12121c] p-6`}
            >
              <Quote className="h-8 w-8 text-vx-primary/80" />
              <div className="mt-3 flex gap-1 text-amber-400" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-4 min-h-[110px] text-sm leading-relaxed text-slate-300">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-vx-primary to-vx-accent text-sm font-bold text-white">
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-[11px] text-vx-mutedfg">{t.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonials"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-vx-border bg-[#12121c] text-slate-300 transition hover:border-vx-primary/60 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-label={`Show testimonial ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-7 bg-gradient-to-r from-vx-primary to-vx-accent" : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next testimonials"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-vx-border bg-[#12121c] text-slate-300 transition hover:border-vx-primary/60 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-8 lg:grid-cols-4">
        {STATS.map(([value, label]) => (
          <div key={label} className="text-center">
            <p className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-3xl font-bold text-transparent sm:text-4xl">
              {value}
            </p>
            <p className="mt-1.5 text-xs text-vx-mutedfg">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
