"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, Minus, Plus, Search, X } from "lucide-react";
import type { FaqItem } from "@/lib/blog";

export function FaqSection({
  faqs,
  title = "Frequently asked questions",
  subtitle = "Everything you need to know about trading, funding and security on our platform.",
  compact = false,
  limit,
  filterable = false,
  hideAllLink = false,
}: {
  faqs: FaqItem[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  limit?: number;
  filterable?: boolean;
  hideAllLink?: boolean;
}) {
  const pool = useMemo(() => faqs.slice(0, limit ?? (compact ? 6 : 12)), [faqs, limit, compact]);
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => Array.from(new Set(pool.map((f) => f.category).filter(Boolean))),
    [pool],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return pool.filter((f) => {
      if (category !== "All" && f.category !== category) return false;
      if (!term) return true;
      return f.question.toLowerCase().includes(term) || f.answer.toLowerCase().includes(term);
    });
  }, [pool, category, query]);

  if (!faqs.length) return null;

  return (
    <section id="faq" className="px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-vx-primary/25 bg-vx-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vx-primary">
            <HelpCircle className="h-3 w-3" /> FAQ
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">{title}</h2>
          {subtitle && <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-vx-mutedfg">{subtitle}</p>}
        </div>

        {filterable && (
          <div className="mt-8 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions and answers…"
                aria-label="Search frequently asked questions"
                className="h-12 w-full rounded-xl border border-vx-border bg-[#12121c] pl-11 pr-10 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-vx-primary/50"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {["All", ...categories].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? "border-vx-primary/50 bg-vx-primary/15 text-white"
                        : "border-vx-border bg-[#12121c] text-slate-400 hover:border-vx-primary/30 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">
              Showing {filtered.length} of {pool.length} answers
            </p>
          </div>
        )}

        <div className="mt-7 space-y-3">
          {filtered.map((faq) => {
            const open = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border transition ${
                  open ? "border-vx-primary/40 bg-[#12121c]" : "border-vx-border bg-[#12121c]/70 hover:border-vx-primary/25"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="flex items-center gap-3">
                    {faq.category && (
                      <span className="hidden rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-400 sm:inline-block">
                        {faq.category}
                      </span>
                    )}
                    <span className="text-sm font-semibold text-white">{faq.question}</span>
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition ${
                      open ? "border-vx-primary/50 bg-vx-primary/20 text-vx-primary" : "border-white/10 text-slate-400"
                    }`}
                  >
                    {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
                {open && (
                  <div className="border-t border-white/[0.06] px-5 py-4">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-vx-mutedfg">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-vx-border bg-[#12121c] px-5 py-10 text-center">
              <p className="text-sm font-semibold text-white">No answers match your search.</p>
              <p className="mt-1.5 text-xs text-vx-mutedfg">
                Try a different keyword or category, or contact our team on live chat.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                className="mt-4 rounded-lg border border-vx-border px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {!hideAllLink && (
          <div className="mt-7 text-center">
            <Link
              href="/faqs"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-vx-border px-5 text-xs font-semibold text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
            >
              View all FAQs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
