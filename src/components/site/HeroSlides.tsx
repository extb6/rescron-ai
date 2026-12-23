"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CandlestickChart, Percent, TrendingUp, Zap } from "lucide-react";

const SLIDES = [
  { word: "Global", image: "/brand/hero/hero-global.jpg", caption: "150+ countries · one account" },
  { word: "Pro", image: "/brand/hero/hero-pro.jpg", caption: "Institutional-grade execution" },
  { word: "Profit", image: "/brand/hero/hero-profit.jpg", caption: "AI-managed daily returns" },
  { word: "Master", image: "/brand/hero/hero-master.jpg", caption: "Multi-asset trading terminal" },
];

const FEATURES = [
  { icon: Zap, title: "Instant Execution", body: "Sub-millisecond trade execution", color: "text-vx-primary bg-vx-primary/15" },
  { icon: TrendingUp, title: "Smart Analytics", body: "AI-powered market insights", color: "text-vx-accent bg-vx-accent/15" },
  { icon: Percent, title: "Zero Spread", body: "0% commission always", color: "text-sky-400 bg-sky-400/15" },
];

const STATS = [
  ["$50B+", "Daily Volume"],
  ["150+", "Countries"],
  ["24/7", "Support"],
];

export function HeroSlides({ primaryHref = "/register" }: { primaryHref?: string }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const word = SLIDES[index].word;
    let char = 0;
    let typeTimer: ReturnType<typeof setTimeout> | undefined;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let delTimer: ReturnType<typeof setTimeout> | undefined;

    setTyped("");

    const type = () => {
      char += 1;
      setTyped(word.slice(0, char));
      if (char < word.length) {
        typeTimer = setTimeout(type, 95);
      } else {
        holdTimer = setTimeout(() => {
          const erase = () => {
            char -= 1;
            setTyped(word.slice(0, Math.max(0, char)));
            if (char > 0) {
              delTimer = setTimeout(erase, 48);
            } else {
              setIndex((i) => (i + 1) % SLIDES.length);
            }
          };
          erase();
        }, 2500);
      }
    };

    typeTimer = setTimeout(type, 260);

    return () => {
      if (typeTimer) clearTimeout(typeTimer);
      if (holdTimer) clearTimeout(holdTimer);
      if (delTimer) clearTimeout(delTimer);
    };
  }, [index]);

  const active = SLIDES[index];

  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] flex-col justify-center overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pb-20">
      {/* Synced, blurred background slides */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.word}
            data-active={i === index}
            className="vx-hero-slide"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        ))}
        <div className="vx-hero-overlay absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.022)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.022)_1px,transparent_1px)] bg-[size:52px_52px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-200 backdrop-blur-md">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vx-accent opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-vx-accent" />
          </span>
          AI-powered multi-asset trading
        </div>

        <h1 className="mt-6 text-[2.7rem] font-black leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]">
          Master
          <br />
          <span className="bg-gradient-to-r from-vx-primary via-[#8b5cf6] to-vx-accent bg-clip-text text-transparent">
            {typed}
          </span>
          <span className="ml-1 inline-block animate-pulse font-light text-vx-primary">_</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-slate-300/90 sm:text-lg md:text-xl">
          Experience lightning-fast execution, real-time market analysis, and advanced trading tools. VornexChain
          brings professional-grade trading to everyone.
        </p>

        <div className="mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-md transition hover:border-vx-primary/40"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${f.color}`}>
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white md:text-base">{f.title}</h3>
                <p className="mt-1 text-xs text-slate-400 md:text-sm">{f.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex max-w-3xl flex-wrap items-center gap-x-10 gap-y-5">
          {STATS.map(([value, label]) => (
            <div key={label}>
              <p className="text-2xl font-bold text-white md:text-3xl">{value}</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href={primaryHref}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-7 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(168,85,247,0.9)] transition hover:opacity-90"
          >
            Start Trading Now <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/app/trade"
            className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:border-vx-accent/50 hover:bg-white/[0.08]"
          >
            <CandlestickChart className="h-4 w-4 text-vx-accent" /> Launch Terminal
          </Link>
        </div>

        {/* Slide indicators */}
        <div className="mt-12 flex flex-wrap items-center gap-3">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.word}
              type="button"
              aria-label={`Show ${slide.word} slide`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === index ? "w-10 bg-gradient-to-r from-vx-primary to-vx-accent" : "w-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
          <span className="ml-1 text-[11px] font-medium tracking-wide text-slate-400">{active.caption}</span>
        </div>
      </div>
    </section>
  );
}
