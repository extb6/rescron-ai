"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Languages, Loader2, Search } from "lucide-react";
import { useTranslator } from "./TranslatorProvider";

export function LanguageSwitcher({
  variant = "compact",
  className = "",
  placement = "down",
}: {
  variant?: "compact" | "icon" | "full";
  className?: string;
  placement?: "down" | "up";
}) {
  const { lang, setLang, translating, languages } = useTranslator();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Keep the panel horizontally centred on its trigger, clamped to the viewport so it never clips.
  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    function place() {
      const btn = btnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const width = Math.min(290, window.innerWidth - 24);
      const centered = rect.left + rect.width / 2 - width / 2;
      const left = Math.min(Math.max(centered, 12), Math.max(12, window.innerWidth - width - 12));
      setPos(
        placement === "up"
          ? { left, width, bottom: window.innerHeight - rect.top + 8 }
          : { left, width, top: rect.bottom + 8 },
      );
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, placement]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const current = useMemo(() => languages.find((l) => l.code === lang) ?? languages[0], [languages, lang]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return languages;
    return languages.filter(
      (l) => l.name.toLowerCase().includes(q) || l.native.toLowerCase().includes(q) || l.code.toLowerCase().includes(q),
    );
  }, [languages, query]);

  if (!languages.length) return null;

  if (variant === "full") {
    return (
      <div data-no-translate className={className}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 80+ languages…"
            className="input pl-9"
          />
        </div>
        <div className="mt-3 grid max-h-[320px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {filtered.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  setLang(l.code);
                  setQuery("");
                }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? "border-brand/50 bg-brand/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                <span className="text-base leading-none">{l.flag}</span>
                <span className="min-w-0 flex-1 truncate">{l.native}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-brand-bright" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isIconOnly = variant === "icon";

  return (
    <div ref={ref} className={`relative ${className}`} data-no-translate>
      <button
        ref={btnRef}
        type="button"
        aria-label={`Change language${current ? ` (current: ${current.name})` : ""}`}
        title="Change language"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={
          isIconOnly
            ? `relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-brand/40 hover:text-white ${
                open ? "border-brand/50 text-white" : "text-slate-300"
              }`
            : "inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs font-medium text-slate-300 transition hover:border-brand/40 hover:text-white"
        }
      >
        {translating ? (
          <Loader2 className="h-4 w-4 animate-spin text-brand-bright" />
        ) : (
          <Languages className={`h-4 w-4 ${lang !== "en" ? "text-brand-bright" : ""}`} />
        )}
        {isIconOnly ? (
          lang !== "en" && (
            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand-bright shadow-[0_0_8px_rgba(91,168,255,0.9)]" />
          )
        ) : (
          <>
            <span className="text-sm leading-none">{current?.flag ?? "🌐"}</span>
            <span className="hidden xl:inline">{current?.code.toUpperCase() ?? "EN"}</span>
            <ChevronDown className={`h-3 w-3 transition ${open ? "rotate-180" : ""}`} />
          </>
        )}
      </button>
      {open && (
        <div
          className="fixed z-[120] overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-panel"
          style={pos ? { left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom } : { visibility: "hidden" }}
        >
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-3 py-2.5">
            <Globe className="h-3.5 w-3.5 shrink-0 text-brand-bright" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language…"
              aria-label="Search language"
              className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
            {current && (
              <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                {current.code}
              </span>
            )}
          </div>
          <div className="max-h-[300px] overflow-y-auto p-1.5" role="listbox" aria-label="Languages">
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500">No language found.</p>
            ) : (
              filtered.map((l) => {
                const active = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(l.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      active ? "bg-brand/15 font-semibold text-brand-bright" : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="text-base leading-none">{l.flag}</span>
                    <span className="min-w-0 flex-1 truncate">{l.native}</span>
                    <span className="font-mono text-[10px] uppercase text-slate-500">{l.code}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
