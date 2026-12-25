"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isRtlLanguage } from "@/lib/languages";

export type UiLanguage = { code: string; name: string; native: string; flag: string; rtl?: boolean };

type TranslatorCtx = {
  lang: string;
  setLang: (code: string) => void;
  translating: boolean;
  languages: UiLanguage[];
};

const Ctx = createContext<TranslatorCtx>({ lang: "en", setLang: () => {}, translating: false, languages: [] });

const STORE_KEY = "vx_lang";
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "INPUT", "OPTION", "SVG", "PATH"]);
const SKIP_SELECTOR = "[data-no-translate], [translate='no'], .vx-no-translate";

function shouldSkip(text: string) {
  const t = text.trim();
  if (t.length < 2) return true;
  if (/^[\d\s.,:%$€£¥+\-/()#&]+$/.test(t)) return true;
  if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(t)) return true;
  if (/^https?:\/\//.test(t)) return true;
  return false;
}

function skippedByAncestor(node: Node) {
  let el: Element | null = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.matches?.(SKIP_SELECTOR)) return true;
    el = el.parentElement;
  }
  return false;
}

export function TranslatorProvider({
  children,
  languages,
  enabled = true,
}: {
  children: React.ReactNode;
  languages: UiLanguage[];
  enabled?: boolean;
}) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");
  const [lang, setLangState] = useState("en");
  const [translating, setTranslating] = useState(false);
  const langRef = useRef("en");
  const originals = useRef(new WeakMap<Text, string>());
  const translatedNodes = useRef(new WeakMap<Text, string>());
  const applying = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = useRef<Set<string>>(new Set());

  const runTranslation = useCallback(
    async (code: string) => {
      if (code === "en" || !enabled || isAdmin) return;
      setTranslating(true);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      let n = walker.nextNode();
      while (n) {
        nodes.push(n as Text);
        n = walker.nextNode();
      }
      const unique = new Map<string, Text[]>();
      for (const node of nodes) {
        if (skippedByAncestor(node)) continue;
        const current = node.nodeValue ?? "";
        const orig = originals.current.get(node);
        // React may have rewritten the node — capture the fresh source text.
        if (orig === undefined || (current !== orig && current !== translatedNodes.current.get(node))) {
          if (shouldSkip(current)) continue;
          originals.current.set(node, current);
        }
        const source = originals.current.get(node)!;
        const key = source.trim();
        if (!key) continue;
        const list = unique.get(key);
        if (list) list.push(node);
        else unique.set(key, [node]);
      }
      const keys = Array.from(unique.keys()).filter((k) => !inflight.current.has(`${code}:${k}`));
      const CHUNK = 30;
      for (let i = 0; i < keys.length; i += CHUNK) {
        const chunk = keys.slice(i, i + CHUNK);
        chunk.forEach((k) => inflight.current.add(`${code}:${k}`));
        try {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tl: code, texts: chunk }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as { translations?: string[] };
          const translations = data.translations ?? [];
          if (langRef.current !== code) return;
          applying.current = true;
          chunk.forEach((key, idx) => {
            const translated = translations[idx];
            if (!translated || translated === key) return;
            const list = unique.get(key) ?? [];
            for (const node of list) {
              const orig = originals.current.get(node) ?? key;
              const lead = orig.match(/^\s*/)?.[0] ?? "";
              const trail = orig.match(/\s*$/)?.[0] ?? "";
              const next = `${lead}${translated}${trail}`;
              if (node.nodeValue !== next) node.nodeValue = next;
              translatedNodes.current.set(node, next);
            }
          });
          applying.current = false;
        } catch {
          applying.current = false;
        }
      }
      if (langRef.current === code) setTranslating(false);
    },
    [enabled, isAdmin],
  );

  const restore = useCallback(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n = walker.nextNode();
    applying.current = true;
    while (n) {
      const node = n as Text;
      const orig = originals.current.get(node);
      if (orig !== undefined && node.nodeValue !== orig) node.nodeValue = orig;
      n = walker.nextNode();
    }
    applying.current = false;
  }, []);

  const schedule = useCallback(
    (code: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (code === "en" || isAdmin) restore();
        else runTranslation(code);
      }, 120);
    },
    [isAdmin, restore, runTranslation],
  );

  const setLang = useCallback(
    (code: string) => {
      setLangState(code);
      langRef.current = code;
      try {
        window.localStorage.setItem(STORE_KEY, code);
      } catch {
        /* ignore */
      }
      const html = document.documentElement;
      html.lang = code;
      html.dir = isRtlLanguage(code) ? "rtl" : "ltr";
      if (code === "en") {
        restore();
        setTranslating(false);
      } else {
        runTranslation(code);
      }
    },
    [restore, runTranslation],
  );

  // Restore saved language on first mount.
  useEffect(() => {
    if (!enabled) return;
    let saved = "en";
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw && languages.some((l) => l.code === raw)) saved = raw;
    } catch {
      /* ignore */
    }
    if (saved !== "en") {
      setLangState(saved);
      langRef.current = saved;
      document.documentElement.lang = saved;
      document.documentElement.dir = isRtlLanguage(saved) ? "rtl" : "ltr";
      schedule(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-apply when navigating (new page content) or when the route enters/leaves admin.
  useEffect(() => {
    const code = langRef.current;
    if (code === "en") return;
    if (isAdmin) restore();
    else schedule(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, isAdmin]);

  // Watch for DOM updates (React re-renders, modals, etc.) and translate new copy.
  useEffect(() => {
    if (!enabled) return;
    const observer = new MutationObserver(() => {
      if (applying.current) return;
      const code = langRef.current;
      if (code === "en") return;
      if (isAdmin) return;
      schedule(code);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [enabled, isAdmin, schedule]);

  const value = useMemo(() => ({ lang, setLang, translating, languages }), [lang, setLang, translating, languages]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTranslator() {
  return useContext(Ctx);
}
