"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemeChoice } from "./ThemeProvider";

const OPTIONS: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: "dark", label: "Dark", icon: Moon },
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeSwitcher({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const { theme, setTheme } = useTheme();

  if (variant === "full") {
    return (
      <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Theme">
        {OPTIONS.map((opt) => {
          const active = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(opt.value)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-xs font-semibold transition ${
                active
                  ? "border-brand/50 bg-brand/15 text-white shadow-[0_0_24px_-10px_rgba(59,140,255,0.8)]"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-white"
              }`}
            >
              <opt.icon className={`h-5 w-5 ${active ? "text-brand-bright" : ""}`} />
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-xl border border-white/10 bg-white/[0.03] p-0.5"
      role="group"
      aria-label="Theme"
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            title={`${opt.label} theme`}
            aria-label={`${opt.label} theme`}
            aria-pressed={active}
            onClick={() => setTheme(opt.value)}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
              active ? "bg-brand/25 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            <opt.icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
