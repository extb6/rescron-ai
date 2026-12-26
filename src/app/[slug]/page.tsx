import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { SITE_PAGES, getSitePage } from "@/lib/site-pages";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return SITE_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getSitePage(slug);
  if (!page) return pageMetadata({ title: "Page not found", description: "The page you requested could not be found.", path: `/${slug}`, noIndex: true });
  return pageMetadata({
    title: page.title,
    description: page.intro,
    path: `/${slug}`,
    keywords: [page.title, page.eyebrow, "VornexChain", page.slug],
  });
}

export default async function SiteInfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getSitePage(slug);
  if (!page) notFound();

  const user = await getSessionUser().catch(() => null);
  const primaryHref = user ? "/app" : "/register";

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} />

      <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-16 sm:px-6 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[360px] w-[620px] -translate-x-1/2 rounded-full bg-vx-primary/20 blur-[120px]" />
        <div className="relative mx-auto max-w-3xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-vx-primary">{page.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            {page.title.split(" ").map((word, i, arr) => {
              if (i < arr.length - 1) return `${word} `;
              return (
                <span key={i} className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">
                  {word}
                </span>
              );
            })}
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-vx-mutedfg sm:text-base">{page.intro}</p>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-10">
          {page.sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-lg font-bold text-white sm:text-xl">{section.heading}</h2>
              <div className="mt-3 space-y-3">
                {section.body.map((para, i) => (
                  <p key={i} className="text-sm leading-relaxed text-vx-mutedfg">
                    {para}
                  </p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-4 space-y-2.5">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vx-primary" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {slug === "contact" && (
            <div className="rounded-2xl border border-vx-primary/25 bg-gradient-to-r from-vx-primary/[0.12] via-ink-850 to-vx-accent/[0.12] p-6">
              <p className="text-sm font-semibold text-white">Prefer email?</p>
              <p className="mt-1 text-sm text-vx-mutedfg">
                Write to{" "}
                <a href="mailto:support@vornexchain.pro" className="text-vx-accent underline underline-offset-2">
                  support@vornexchain.pro
                </a>{" "}
                and our team will get back to you.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-8">
            <Link
              href={primaryHref}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {user ? "Open dashboard" : "Open Account"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-lg border border-vx-border px-5 text-sm font-semibold text-slate-200 transition hover:border-vx-primary/50"
            >
              Back to home
            </Link>
          </div>
        </div>
      </section>

      <SiteExtras />
      <Footer />
    </div>
  );
}
