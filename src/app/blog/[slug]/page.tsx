import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Share2, UserRound } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteExtras } from "@/components/site/SiteExtras";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getPostBySlug, getPublishedPosts } from "@/lib/blog";
import { JsonLd } from "@/components/site/JsonLd";
import { absoluteUrl, breadcrumbJsonLd, SEO_BANNER } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  if (!post) return pageMetadata({ title: "Article not found", description: "Read market insights and trading education on the VornexChain blog.", path: "/blog", noIndex: true });
  const description = post.excerpt || post.content.replace(/\s+/g, " ").slice(0, 158);
  return pageMetadata({
    title: post.title,
    description,
    path: `/blog/${slug}`,
    image: post.cover_image || undefined,
    type: "article",
    publishedTime: post.published_at ? new Date(post.published_at).toISOString() : undefined,
    modifiedTime: post.updated_at ? new Date(post.updated_at).toISOString() : undefined,
    authors: [post.author || "VornexChain Desk"],
    keywords: ["blog", "market insights", post.author || "VornexChain Desk"],
  });
}

function renderBlocks(content: string) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flushList = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="my-4 space-y-2 pl-1">
        {list.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-vx-primary" /> <span>{item}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  };
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) {
      flushList();
      return;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      list.push(line.slice(2));
      return;
    }
    flushList();
    if (line.startsWith("### ")) {
      blocks.push(<h3 key={i} className="mt-7 text-lg font-bold text-white">{line.slice(4)}</h3>);
    } else if (line.startsWith("## ")) {
      blocks.push(<h2 key={i} className="mt-8 text-xl font-bold text-white">{line.slice(3)}</h2>);
    } else if (line.startsWith("# ")) {
      blocks.push(<h2 key={i} className="mt-8 text-2xl font-bold text-white">{line.slice(2)}</h2>);
    } else if (line.startsWith("> ")) {
      blocks.push(
        <blockquote key={i} className="my-4 border-l-2 border-vx-primary/60 pl-4 text-sm italic leading-relaxed text-slate-300">
          {line.slice(2)}
        </blockquote>,
      );
    } else {
      blocks.push(<p key={i} className="my-3 text-sm leading-7 text-slate-300 sm:text-[15px]">{line}</p>);
    }
  });
  flushList();
  return blocks;
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [user, config, sectors, post, posts] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getPostBySlug(slug).catch(() => null),
    getPublishedPosts(12).catch(() => []),
  ]);
  if (!post || post.status !== "published") notFound();
  const related = posts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt || post.content.replace(/\s+/g, " ").slice(0, 160),
            image: [absoluteUrl(post.cover_image || SEO_BANNER)],
            datePublished: new Date(post.published_at || post.created_at).toISOString(),
            dateModified: new Date(post.updated_at || post.published_at || post.created_at).toISOString(),
            author: { "@type": "Person", name: post.author || "VornexChain Desk" },
            publisher: {
              "@type": "Organization",
              name: "VornexChain",
              logo: { "@type": "ImageObject", url: absoluteUrl("/images/logo.png") },
            },
            mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/blog/${post.slug}`) },
          },
        ]}
      />
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to blog
        </Link>
        <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">{post.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" /> {post.author}</span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
          </span>
          {config?.socials.find((s) => s.key === "social_telegram") && (
            <a
              href={config.socials.find((s) => s.key === "social_telegram")!.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-vx-primary hover:text-vx-accent"
            >
              <Share2 className="h-3.5 w-3.5" /> Share on Telegram
            </a>
          )}
        </div>

        {post.cover_image && (
          <img src={post.cover_image} alt={post.title} className="mt-8 aspect-[16/9] w-full rounded-2xl border border-vx-border object-cover" />
        )}
        {post.excerpt && <p className="mt-7 text-base font-medium leading-relaxed text-slate-200">{post.excerpt}</p>}

        <div className="mt-6 border-t border-white/[0.06] pt-6">{renderBlocks(post.content)}</div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-5xl border-t border-white/[0.06] px-4 py-12 sm:px-6">
          <h2 className="text-lg font-bold text-white">More from the blog</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="rounded-2xl border border-vx-border bg-ink-850 p-5 transition hover:border-vx-primary/45">
                <p className="font-mono text-[10px] uppercase tracking-wider text-vx-primary">
                  {new Date(r.published_at || r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
                </p>
                <h3 className="mt-2 text-sm font-bold leading-snug text-white">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteExtras showFaq={false} />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
