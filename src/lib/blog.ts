import { sql } from "./db";
import { getSettings } from "./settings";

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author: string;
  status: string;
  published_at: string;
  created_at: string;
  updated_at: string;
};

export type FaqItem = {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort: number;
  status: boolean;
  show_on_site: boolean;
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function getPublishedPosts(limit = 30): Promise<BlogPost[]> {
  try {
    const res = await sql<BlogPost>(
      `SELECT id, slug, title, excerpt, content, cover_image, author, status, published_at, created_at, updated_at
       FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC LIMIT $1`,
      [limit],
    );
    return res.rows;
  } catch {
    return [];
  }
}

export async function getAllPosts(): Promise<BlogPost[]> {
  try {
    const res = await sql<BlogPost>(
      `SELECT id, slug, title, excerpt, content, cover_image, author, status, published_at, created_at, updated_at
       FROM blog_posts ORDER BY created_at DESC LIMIT 200`,
    );
    return res.rows;
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await sql<BlogPost>(
      `SELECT id, slug, title, excerpt, content, cover_image, author, status, published_at, created_at, updated_at
       FROM blog_posts WHERE slug = $1 LIMIT 1`,
      [slug],
    );
    return res.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getFaqs(opts: { siteOnly?: boolean; limit?: number } = {}): Promise<FaqItem[]> {
  try {
    const where = opts.siteOnly ? "WHERE status = TRUE AND show_on_site = TRUE" : "WHERE status = TRUE";
    const res = await sql<FaqItem>(
      `SELECT id, question, answer, category, sort, status, show_on_site FROM faqs ${where} ORDER BY sort ASC, id ASC LIMIT $1`,
      [opts.limit ?? 100],
    );
    return res.rows;
  } catch {
    return [];
  }
}

export async function getAllFaqs(): Promise<FaqItem[]> {
  try {
    const res = await sql<FaqItem>(
      `SELECT id, question, answer, category, sort, status, show_on_site FROM faqs ORDER BY sort ASC, id ASC LIMIT 300`,
    );
    return res.rows;
  } catch {
    return [];
  }
}

/**
 * Post a published blog announcement to the configured Telegram channel.
 * Returns { ok, skipped?, error? } — never throws.
 */
export async function postToTelegram(post: BlogPost): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  try {
    const s = await getSettings();
    if (s.telegram_enabled !== "true" || !s.telegram_bot_token || !s.telegram_channel_id) {
      return { ok: false, skipped: true };
    }
    const base = (s.company_home_url || "https://vornexchain.pro").replace(/\/$/, "");
    const url = `${base}/blog/${post.slug}`;
    const text = [
      `📢 *${post.title}*`,
      "",
      post.excerpt || post.content.slice(0, 240),
      "",
      `Read more: ${url}`,
    ].join("\n");
    const res = await fetch(`https://api.telegram.org/bot${s.telegram_bot_token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: s.telegram_channel_id,
        text,
        parse_mode: "Markdown",
        disable_web_page_preview: false,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      return { ok: false, error: `Telegram ${res.status}: ${body.slice(0, 160)}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Telegram request failed" };
  }
}
