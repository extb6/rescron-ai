"use client";

import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
import type { BlogPost } from "@/lib/blog";

function Card({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group mx-3 flex w-[300px] shrink-0 overflow-hidden rounded-2xl border border-vx-border bg-[#12121c] transition hover:border-vx-primary/45 sm:w-[340px]"
    >
      <div className="relative h-[104px] w-[120px] shrink-0 overflow-hidden bg-vx-primary/10 sm:w-[130px]">
        {post.cover_image ? (
          <img
            src={post.cover_image}
            alt={post.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-vx-primary/30 to-vx-accent/20 text-vx-primary">
            <Newspaper className="h-7 w-7" />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-vx-primary">
          {new Date(post.published_at || post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-white">{post.title}</h3>
        <p className="mt-1 line-clamp-1 text-[11px] text-vx-mutedfg">{post.excerpt || post.author}</p>
        <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-vx-primary">
          Read article <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

export function BlogSlider({ posts }: { posts: BlogPost[] }) {
  if (!posts.length) return null;
  const items = posts.slice(0, 12);
  const loop = [...items, ...items];

  return (
    <section className="border-t border-white/[0.06] bg-[#0a0a14] py-10" aria-label="Latest from the blog">
      <div className="mx-auto mb-5 flex w-full max-w-[1280px] items-center justify-between px-5 sm:px-8">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-vx-primary">Insights &amp; updates</p>
          <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">From the VornexChain blog</h2>
        </div>
        <Link
          href="/blog"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-vx-border px-3.5 text-xs font-semibold text-slate-200 transition hover:border-vx-primary/50 hover:text-white"
        >
          All articles <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="vx-blog-mask overflow-hidden">
        <div className="vx-blog-track py-1">
          {loop.map((post, i) => (
            <Card key={`${post.id}-${i}`} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
