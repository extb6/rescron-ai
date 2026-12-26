import type { Metadata } from "next";

/** Canonical production origin used for canonical URLs, Open Graph and sitemaps. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.vornexchain.pro").replace(/\/+$/, "");
export const SITE_NAME = "VornexChain";
export const SITE_TAGLINE = "All-in-One Financial Ecosystem";
export const SITE_DESCRIPTION =
  "Trade stocks, ETFs, bonds, forex, crypto futures and commodities from one account — with institutional-grade execution, managed auto-trading plans and 24/7 support.";

/** 1200×630 search / Open Graph banner. */
export const SEO_BANNER = "/seo/seo-banner.png";
/** 1200×630 social link preview banner (X / Twitter, Telegram, WhatsApp, LinkedIn). */
export const SOCIAL_BANNER = "/seo/social-banner.png";
/** 1080×1080 square social profile / post banner. */
export const SOCIAL_SQUARE = "/seo/social-square.png";

export const DEFAULT_KEYWORDS = [
  "VornexChain",
  "online trading platform",
  "stocks and ETFs",
  "forex trading",
  "crypto futures",
  "commodities trading",
  "managed auto trading plans",
  "copy trading",
  "multi-asset investing",
  "trade portfolio",
];

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export type PageSeo = {
  /** Page title. With `absoluteTitle` false (default) the root template appends "· VornexChain". */
  title: string;
  description: string;
  /** Route path, e.g. "/plans" — becomes the canonical URL. */
  path?: string;
  /** Optional image path or absolute URL. Defaults to the SEO banner. */
  image?: string;
  imageAlt?: string;
  /** Use the social link banner for Twitter cards (default true). */
  socialImage?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
};

/**
 * Builds a complete, consistent metadata object for a page: title, description,
 * canonical URL, keywords, robots, Open Graph (with 1200×630 image) and the
 * Twitter/X summary_large_image card.
 */
export function pageMetadata({
  title,
  description,
  path = "/",
  image = SEO_BANNER,
  imageAlt,
  socialImage = SOCIAL_BANNER,
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  noIndex = false,
  absoluteTitle = false,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const ogImage = absoluteUrl(image);
  const twImage = absoluteUrl(socialImage || image);
  const alt = imageAlt || `${title} — ${SITE_NAME}`;
  const mergedKeywords = Array.from(new Set([...(keywords ?? []), ...DEFAULT_KEYWORDS])).slice(0, 18);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: mergedKeywords,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: "en_US",
      images: [{ url: ogImage, width: 1200, height: 630, alt }],
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      site: "@vornexchain",
      creator: "@vornexchain",
      title,
      description,
      images: [{ url: twImage, alt }],
    },
  };
}

/** Metadata for private / transactional pages that should never be indexed. */
export function privatePageMetadata(title: string, description?: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false, nocache: true },
  };
}

export type Crumb = { name: string; path: string };

/** JSON-LD BreadcrumbList helper. */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** JSON-LD Organization / FinancialService entity for the site root. */
export function organizationJsonLd(socials: { label: string; href: string }[] = [], email = "support@vornexchain.pro") {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/images/logo.png"),
      width: 1597,
      height: 338,
    },
    image: absoluteUrl(SEO_BANNER),
    description: SITE_DESCRIPTION,
    email,
    sameAs: socials.map((s) => s.href).filter(Boolean),
  };
}

/** JSON-LD WebSite entity with sitelinks search box. */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "Vornexchain",
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/blog?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}
