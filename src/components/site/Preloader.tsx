"use client";

import { useEffect, useState } from "react";

const KEY = "vx_preloaded_v1";

/**
 * Branded first-paint preloader. Shows once per browser session, then fades
 * out and removes itself from the tree so it never blocks interaction.
 */
export function Preloader() {
  const [state, setState] = useState<"loading" | "hiding" | "done">("loading");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(KEY)) {
        setState("done");
        return;
      }
    } catch {
      /* storage can be blocked — fall through and show once */
    }

    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();

    const beginHide = () => {
      const wait = Math.max(0, 900 - (Date.now() - started));
      hideTimer = setTimeout(() => {
        setState("hiding");
        try {
          window.sessionStorage.setItem(KEY, "1");
        } catch {
          /* ignore */
        }
        doneTimer = setTimeout(() => setState("done"), 600);
      }, wait);
    };

    if (document.readyState === "complete") beginHide();
    else window.addEventListener("load", beginHide, { once: true });

    // Safety net for slow assets: never hold the page longer than 2.6s.
    const cap = setTimeout(() => {
      setState("hiding");
      try {
        window.sessionStorage.setItem(KEY, "1");
      } catch {
        /* ignore */
      }
      doneTimer = setTimeout(() => setState("done"), 600);
    }, 2600);

    return () => {
      window.removeEventListener("load", beginHide);
      if (hideTimer) clearTimeout(hideTimer);
      if (doneTimer) clearTimeout(doneTimer);
      clearTimeout(cap);
    };
  }, []);

  if (state === "done") return null;

  return (
    <div className="vx-preloader" data-state={state} aria-hidden="true">
      <div className="flex flex-col items-center">
        <div className="relative mb-7 flex h-[86px] w-[86px] items-center justify-center">
          <span className="vx-preloader-ring" />
          <span className="vx-preloader-ring" />
          <img
            src="/brand/vornex-mark.png"
            alt=""
            width={78}
            height={68}
            className="vx-preloader-mark relative h-[68px] w-[78px] object-contain"
          />
        </div>
        <p className="text-[22px] font-semibold tracking-[-0.03em] text-white">
          Vornex<span className="text-brand-gradient">Chain</span>
        </p>
        <div className="vx-preloader-bar mt-6">
          <span />
        </div>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
          Initialising market engine
        </p>
      </div>
    </div>
  );
}
