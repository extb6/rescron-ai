import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ArrowRight, CalendarDays, Newspaper, UserRound } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Blog & Market Insights",
  description: "Market insights, product updates and trading education from the VornexChain desk.",
  path: "/blog",
  keywords: ["trading blog", "market insights", "trading education", "VornexChain news"],
});

export default async function BlogIndexPage() {
  const [user, config, sectors, posts] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getPublishedPosts(30).catch(() => []),
  ]);
  const [featured, ...rest] = posts;

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      <section className="border-b border-white/[0.06] px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-vx-primary/25 bg-vx-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vx-primary">
            <Newspaper className="h-3 w-3" /> Insights &amp; updates
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">The VornexChain Blog</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
            Market analysis, trading education and platform announcements from our desk — also posted to our Telegram channel.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-vx-border bg-ink-850 p-12 text-center">
            <Newspaper className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-vx-mutedfg">No articles published yet. Check back soon.</p>
          </div>
        ) : (
          <>
            {featured && (
              <Link
                href={`/blog/${featured.slug}`}
                className="group grid overflow-hidden rounded-3xl border border-vx-border bg-ink-850 transition hover:border-vx-primary/45 lg:grid-cols-2"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-vx-primary/10 lg:aspect-auto">
                  {featured.cover_image ? (
                    <img src={featured.cover_image} alt={featured.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="flex h-full min-h-[220px] items-center justify-center bg-gradient-to-br from-vx-primary/30 via-ink-850 to-vx-accent/20">
                      <Newspaper className="h-12 w-12 text-vx-primary" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-center p-7 sm:p-9">
                  <span className="w-fit rounded-full bg-vx-primary/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-vx-primary">Featured</span>
                  <h2 className="mt-4 text-2xl font-bold leading-tight text-white sm:text-3xl">{featured.title}</h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-vx-mutedfg">{featured.excerpt}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" /> {featured.author}</span>
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {new Date(featured.published_at || featured.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</span>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-vx-primary">
                    Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-vx-border bg-ink-850 transition hover:-translate-y-0.5 hover:border-vx-primary/45"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-vx-primary/10">
                      {post.cover_image ? (
                        <img src={post.cover_image} alt={post.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-vx-primary/25 to-vx-accent/15">
                          <Newspaper className="h-9 w-9 text-vx-primary" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-vx-primary">
                        {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
                      </p>
                      <h3 className="mt-2 text-base font-bold leading-snug text-white">{post.title}</h3>
                      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-vx-mutedfg">{post.excerpt}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-vx-primary">
                        Read more <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <SiteExtras />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
