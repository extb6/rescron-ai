"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";

export type LanguageOption = {
  code: string;
  name: string;
  native: string;
  flag: string;
  rtl?: boolean;
};

export function LanguageGrid({
  languages,
  disabled,
}: {
  languages: LanguageOption[];
  disabled: string[];
}) {
  const [off, setOff] = useState<Set<string>>(() => new Set(disabled));
  const [q, setQ] = useState("");

  const active = languages.length - off.size;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return languages;
    return languages.filter(
      (l) =>
        l.name.toLowerCase().includes(term) ||
        l.native.toLowerCase().includes(term) ||
        l.code.toLowerCase().includes(term),
    );
  }, [languages, q]);

  function toggle(code: string) {
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  function enableAll() {
    setOff(new Set());
  }

  function disableAll() {
    setOff(new Set(languages.filter((l) => l.code !== "en").map((l) => l.code)));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search languages…"
            className="input pl-10"
            aria-label="Search languages"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge border-brand/30 bg-brand/10 text-brand-bright">
            {active} / {languages.length} active
          </span>
          <button
            type="button"
            onClick={enableAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-1.5 text-[11px] font-semibold text-neon-lime transition hover:bg-neon-lime/20"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Enable all
          </button>
          <button
            type="button"
            onClick={disableAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:text-white"
          >
            <XCircle className="h-3.5 w-3.5" /> Disable all
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((lang) => {
          const isSource = lang.code === "en";
          const isOn = isSource || !off.has(lang.code);
          return (
            <label
              key={lang.code}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                isOn
                  ? "border-brand/30 bg-brand/[0.07] hover:border-brand/50"
                  : "border-white/10 bg-black/25 hover:border-white/20"
              } ${isSource ? "cursor-default opacity-80" : ""}`}
            >
              <input
                type="checkbox"
                name={`lang_${lang.code}`}
                checked={isOn}
                disabled={isSource}
                onChange={() => toggle(lang.code)}
                className="h-4 w-4 shrink-0 accent-[#3b8cff]"
              />
              <span className="text-lg leading-none">{lang.flag}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-white">{lang.native}</span>
                <span className="block truncate text-[10px] font-mono uppercase tracking-wider text-slate-500">
                  {lang.name} · {lang.code}
                  {lang.rtl ? " · RTL" : ""}
                </span>
              </span>
              {isSource && <span className="badge border-white/10 bg-white/5 text-[9px] text-slate-400">Source</span>}
            </label>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="rounded-xl border border-white/10 bg-black/25 px-4 py-6 text-center text-xs text-slate-500">
          No languages match “{q}”.
        </p>
      )}
    </div>
  );
}
