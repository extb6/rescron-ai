"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ThemeChoice = "dark" | "light";
const KEY = "vx_theme";

type ThemeCtx = {
  theme: ThemeChoice;
  resolved: ThemeChoice;
  setTheme: (t: ThemeChoice) => void;
};

const Ctx = createContext<ThemeCtx>({ theme: "dark", resolved: "dark", setTheme: () => {} });

function apply(theme: ThemeChoice) {
  if (typeof document === "undefined") return "dark" as const;
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  return theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>("dark");

  useEffect(() => {
    let stored: ThemeChoice = "dark";
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw === "light" || raw === "dark") stored = raw;
      else if (raw === "system") window.localStorage.setItem(KEY, "dark");
    } catch {
      /* ignore */
    }
    setThemeState(stored);
    apply(stored);
  }, []);

  const setTheme = useCallback((next: ThemeChoice) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    apply(next);
  }, []);

  const value = useMemo(() => ({ theme, resolved: theme, setTheme }), [theme, setTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  return useContext(Ctx);
}

/** Runs before paint to avoid a flash of the wrong theme. Defaults to dark. */
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem('${KEY}');if(t!=='light')t='dark';var e=document.documentElement;if(t==='light'){e.classList.add('light');}else{e.classList.remove('light');}e.dataset.theme=t;e.style.colorScheme=t;}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
