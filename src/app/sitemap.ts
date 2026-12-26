import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { TRADE_SECTORS } from "@/lib/sectors";
import { FEATURES } from "@/lib/features";
import { INSTRUMENTS } from "@/lib/instruments";
import { SITE_PAGES } from "@/lib/site-pages";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/features"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/plans"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/trade-sectors"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/sectors"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/markets"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/blog"), lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/faqs"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const infoEntries: MetadataRoute.Sitemap = SITE_PAGES.map((p) => ({
    url: absoluteUrl(`/${p.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: p.slug === "contact" || p.slug === "license" ? 0.6 : 0.4,
  }));

  const sectorEntries: MetadataRoute.Sitemap = TRADE_SECTORS.map((s) => ({
    url: absoluteUrl(`/sectors/${s.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const featureEntries: MetadataRoute.Sitemap = FEATURES.map((f) => ({
    url: absoluteUrl(`/features/${f.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const marketEntries: MetadataRoute.Sitemap = INSTRUMENTS.map((i) => ({
    url: absoluteUrl(`/markets/${i.slug}`),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.6,
  }));

  let postEntries: MetadataRoute.Sitemap = [];
  try {
    const posts = await getPublishedPosts(200);
    postEntries = posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: new Date(p.updated_at || p.published_at || now),
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    postEntries = [];
  }

  return [...staticEntries, ...infoEntries, ...sectorEntries, ...featureEntries, ...marketEntries, ...postEntries];
}
