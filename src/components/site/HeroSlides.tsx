"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Brain, CandlestickChart, Globe2, Percent, ShieldCheck, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import { DEFAULT_HOMEPAGE, type HomepageContent } from "@/lib/homepage";

const HERO_IMAGES = [
  "/brand/hero/hero-global.jpg",
  "/brand/hero/hero-pro.jpg",
  "/brand/hero/hero-profit.jpg",
  "/brand/hero/hero-master.jpg",
];

const FEATURE_ICONS: LucideIcon[] = [Zap, TrendingUp, Percent, ShieldCheck, Brain, Globe2];
const FEATURE_COLORS = [
  "text-vx-primary bg-vx-primary/15",
  "text-vx-accent bg-vx-accent/15",
  "text-sky-400 bg-sky-400/15",
  "text-emerald-400 bg-emerald-400/15",
  "text-amber-400 bg-amber-400/15",
  "text-rose-400 bg-rose-400/15",
];

export function HeroSlides({
  primaryHref = "/register",
  content,
}: {
  primaryHref?: string;
  content?: Partial<HomepageContent>;
}) {
  const c = { ...DEFAULT_HOMEPAGE, ...content };
  const words = c.heroWords.length ? c.heroWords : DEFAULT_HOMEPAGE.heroWords;
  const slides = words.map((w, i) => ({ ...w, image: HERO_IMAGES[i % HERO_IMAGES.length] }));
  const features = c.features.slice(0, 3);
  const stats = c.stats.slice(0, 4);

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const activeIndex = index % slides.length;

  useEffect(() => {
    const word = slides[activeIndex].word;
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
              setIndex((i) => (i + 1) % slides.length);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, slides.length]);

  const active = slides[activeIndex];

  return (
    <section className="vx-hero relative isolate flex min-h-[calc(100svh-72px)] flex-col justify-center overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pb-20">
      {/* Synced background slides */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        {slides.map((slide, i) => (
          <div
            key={`${slide.word}-${i}`}
            data-active={i === activeIndex}
            className="vx-hero-slide"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        ))}
        <div className="vx-hero-overlay absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.022)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.022)_1px,transparent_1px)] bg-[size:52px_52px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-vx-primary sm:text-[11px]">
          {c.heroKicker}
        </p>
        <h1 className="text-[2.7rem] font-black leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl md:text-7xl lg:text-[5.5rem]">
          {c.heroHeading}
          <br />
          <span className="bg-gradient-to-r from-vx-primary via-[#5ba8ff] to-vx-accent bg-clip-text text-transparent">
            {typed}
          </span>
          <span className="ml-1 inline-block animate-pulse font-light text-vx-primary">_</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-slate-300/90 sm:text-lg md:text-xl">
          {c.heroSubtitle}
        </p>

        <div className="mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {features.map((f, i) => {
            const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
            return (
              <div
                key={`${f.title}-${i}`}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-md transition hover:border-vx-primary/40"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${FEATURE_COLORS[i % FEATURE_COLORS.length]}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white md:text-base">{f.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 md:text-sm">{f.body}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex max-w-3xl flex-wrap items-center gap-x-10 gap-y-5">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-white md:text-3xl">{s.value}</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href={primaryHref}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-7 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(59,140,255,0.9)] transition hover:opacity-90"
          >
            {c.primaryCta} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/app/trade"
            className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:border-vx-accent/50 hover:bg-white/[0.08]"
          >
            <CandlestickChart className="h-4 w-4 text-vx-accent" /> {c.secondaryCta}
          </Link>
        </div>

        {/* Slide indicators */}
        <div className="mt-12 flex flex-wrap items-center gap-3">
          {slides.map((slide, i) => (
            <button
              key={`${slide.word}-dot-${i}`}
              type="button"
              aria-label={`Show ${slide.word} slide`}
              aria-pressed={i === activeIndex}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all duration-500 ${
                i === activeIndex ? "w-10 bg-gradient-to-r from-vx-primary to-vx-accent" : "w-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
          <span className="ml-1 text-[11px] font-medium tracking-wide text-slate-400">{active.caption}</span>
        </div>
      </div>
    </section>
  );
}
