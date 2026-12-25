"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { postToTelegram, slugify, type BlogPost } from "@/lib/blog";

export type ActionState = { error?: string; success?: string };

export async function saveBlogPostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim().slice(0, 400);
  const content = String(formData.get("content") || "").trim();
  const coverImage = String(formData.get("cover_image") || "").trim();
  const author = String(formData.get("author") || "VornexChain Desk").trim().slice(0, 80);
  const status = String(formData.get("status") || "published") === "draft" ? "draft" : "published";
  let slug = slugify(String(formData.get("slug") || "") || title);
  if (!title) return { error: "Title is required." };
  if (content.length < 20) return { error: "Write at least a short paragraph of content." };
  if (!slug) slug = `post-${Date.now()}`;

  const clash = await sql<{ id: number }>("SELECT id FROM blog_posts WHERE slug = $1 AND id <> $2", [slug, id]);
  if (clash.rowCount && clash.rowCount > 0) slug = `${slug}-${Math.random().toString(36).slice(2, 5)}`;

  let previousStatus = "";
  if (id > 0) {
    const prev = await sql<{ status: string }>("SELECT status FROM blog_posts WHERE id = $1", [id]);
    previousStatus = prev.rows[0]?.status ?? "";
    await sql(
      `UPDATE blog_posts SET slug=$1, title=$2, excerpt=$3, content=$4, cover_image=$5, author=$6, status=$7,
              published_at = CASE WHEN $7 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
              updated_at = NOW()
       WHERE id=$8`,
      [slug, title, excerpt, content, coverImage, author, status, id],
    );
  } else {
    await sql(
      `INSERT INTO blog_posts (slug, title, excerpt, content, cover_image, author, status, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())`,
      [slug, title, excerpt, content, coverImage, author, status],
    );
  }

  let telegramNote = "";
  if (status === "published" && previousStatus !== "published") {
    const post: BlogPost = {
      id,
      slug,
      title,
      excerpt,
      content,
      cover_image: coverImage,
      author,
      status,
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const result = await postToTelegram(post);
    if (result.ok) telegramNote = " Posted to your Telegram channel.";
    else if (!result.skipped && result.error) telegramNote = ` Telegram post failed: ${result.error}`;
  }

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/", "layout");
  return { success: (id > 0 ? "Post updated." : "Post created.") + telegramNote };
}

export async function deleteBlogPostAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM blog_posts WHERE id = $1", [id]);
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/", "layout");
}

export async function saveFaqAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(formData.get("id") || 0);
  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();
  const category = String(formData.get("category") || "General").trim().slice(0, 60);
  const sort = Math.floor(Number(formData.get("sort") || 0));
  const status = formData.get("status") === "on";
  const showOnSite = formData.get("show_on_site") === "on";
  if (!question || answer.length < 10) return { error: "Add a question and an answer of at least 10 characters." };
  if (id > 0) {
    await sql(
      `UPDATE faqs SET question=$1, answer=$2, category=$3, sort=$4, status=$5, show_on_site=$6, updated_at=NOW() WHERE id=$7`,
      [question, answer, category, sort, status, showOnSite, id],
    );
  } else {
    await sql(
      "INSERT INTO faqs (question, answer, category, sort, status, show_on_site) VALUES ($1,$2,$3,$4,$5,$6)",
      [question, answer, category, sort, status, showOnSite],
    );
  }
  revalidatePath("/admin/faqs");
  revalidatePath("/faqs");
  revalidatePath("/", "layout");
  return { success: id > 0 ? "FAQ updated." : "FAQ created." };
}

export async function deleteFaqAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM faqs WHERE id = $1", [id]);
  revalidatePath("/admin/faqs");
  revalidatePath("/faqs");
  revalidatePath("/", "layout");
}
