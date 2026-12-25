"use client";

import { useEffect, useRef, useState } from "react";
import { Cookie, X } from "lucide-react";

const KEY = "vx_cookie_consent_v1";

export function CookieBanner({
  enabled = true,
  title = "Cookie Policy",
  message = "",
  acceptLabel = "Accept All",
  declineLabel = "Decline",
  policyUrl = "/privacy-policy",
}: {
  enabled?: boolean;
  title?: string;
  message?: string;
  acceptLabel?: string;
  declineLabel?: string;
  policyUrl?: string;
}) {
  const [show, setShow] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) {
      setShow(false);
      return;
    }
    try {
      if (!window.localStorage.getItem(KEY)) {
        const t = setTimeout(() => setShow(true), 1400);
        return () => clearTimeout(t);
      }
    } catch {
      /* ignore */
    }
  }, [enabled]);

  // Keep the Smartsupp launcher clear of the banner on small screens.
  useEffect(() => {
    if (!show) return;
    const panel = panelRef.current;
    if (!panel) return;

    const body = document.body;
    body.classList.add("cookie-banner-visible");
    const syncOffset = () => {
      const rect = panel.getBoundingClientRect();
      body.style.setProperty("--cookie-banner-offset", `${Math.ceil(window.innerHeight - rect.top)}px`);
    };
    syncOffset();
    const observer = new ResizeObserver(syncOffset);
    observer.observe(panel);

    return () => {
      observer.disconnect();
      body.classList.remove("cookie-banner-visible");
      body.style.removeProperty("--cookie-banner-offset");
    };
  }, [show]);

  const close = (value: string) => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setShow(false);
  };

  if (!enabled || !show) return null;

  return (
    <div ref={panelRef} className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-2xl sm:inset-x-auto sm:left-1/2 sm:w-[640px] sm:-translate-x-1/2">
      <div className="relative rounded-2xl border border-vx-border bg-[#12121c] p-4 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] sm:p-6">
        <button
          type="button"
          aria-label="Close cookie policy"
          onClick={() => close("dismissed")}
          className="absolute right-4 top-4 rounded-md p-1 text-slate-400 transition hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-vx-primary/15 text-vx-primary sm:flex">
            <Cookie className="h-6 w-6" />
          </span>
          <div className="pr-4">
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-vx-mutedfg">
              {message ||
                `We use cookies and similar technologies to enhance your browsing experience, analyze site traffic, and personalize content. By clicking "${acceptLabel}", you consent to our use of cookies.`}{" "}
              Learn more in our{" "}
              <a href={policyUrl} className="text-vx-primary underline underline-offset-2">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4 sm:mt-5">
          <div className="hidden flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-400 sm:flex">
            {["Essential (Required)", "Analytics", "Marketing", "Preferences"].map((label) => (
              <label key={label} className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={label === "Essential (Required)"}
                  className="h-3.5 w-3.5 accent-vx-primary"
                />
                {label}
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => close("declined")}
              className="h-9 rounded-lg border border-vx-border px-4 text-xs font-semibold text-slate-200 transition hover:border-vx-primary/50"
            >
              {declineLabel}
            </button>
            <button
              type="button"
              onClick={() => close("accepted")}
              className="h-9 rounded-lg bg-vx-primary px-4 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {acceptLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
