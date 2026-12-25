"use client";

import { useEffect, useState } from "react";

/**
 * Lightweight favicon-only preloader. Shows on every full page load when enabled
 * from Admin → General settings, then fades away and unmounts.
 */
export function Preloader({ enabled = true, favicon = "/icon.png" }: { enabled?: boolean; favicon?: string }) {
  const [state, setState] = useState<"loading" | "hiding" | "done">(enabled ? "loading" : "done");

  useEffect(() => {
    if (!enabled) {
      setState("done");
      return;
    }
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();

    const beginHide = () => {
      const wait = Math.max(0, 420 - (Date.now() - started));
      hideTimer = setTimeout(() => {
        setState("hiding");
        doneTimer = setTimeout(() => setState("done"), 520);
      }, wait);
    };

    if (document.readyState === "complete") beginHide();
    else window.addEventListener("load", beginHide, { once: true });

    // Never hold the page longer than 1.8s on slow networks.
    const cap = setTimeout(() => {
      setState("hiding");
      doneTimer = setTimeout(() => setState("done"), 520);
    }, 1800);

    return () => {
      window.removeEventListener("load", beginHide);
      if (hideTimer) clearTimeout(hideTimer);
      if (doneTimer) clearTimeout(doneTimer);
      clearTimeout(cap);
    };
  }, [enabled]);

  if (!enabled || state === "done") return null;

  return (
    <div className="vx-preloader" data-state={state} aria-hidden="true">
      <img src={favicon} alt="" width={44} height={44} className="vx-preloader-mark" />
    </div>
  );
}
