import Link from "next/link";
import { ExternalLink, Newspaper, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { getAllPosts } from "@/lib/blog";
import { getSettings } from "@/lib/settings";
import { deleteBlogPostAction, saveBlogPostAction } from "@/app/actions/content";
import { saveTelegramSettingsAction, testTelegramAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { ImageUpload } from "@/components/admin/ImageUpload";

export const metadata = { title: "Admin · Blog" };
export const dynamic = "force-dynamic";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const [posts, settings] = await Promise.all([getAllPosts(), getSettings()]);
  const editId = Number(edit || 0);
  const editing = posts.find((p) => p.id === editId);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Content</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Blog posts</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Publish market insights and announcements. Published posts appear on the public blog, in the infinite slider
          above every footer, and can be announced automatically to your Telegram channel.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <section className="neon-card min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Newspaper className="h-4 w-4 text-brand-bright" /> All posts ({posts.length})
          </h2>
          {posts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No posts yet. Create your first article on the right.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {posts.map((p) => (
                <div key={p.id} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-black/25 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                      <span className={`badge ${p.status === "published" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-neon-amber/30 bg-neon-amber/10 text-neon-amber"}`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                      /blog/{p.slug} · {p.author} · {new Date(p.published_at || p.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {p.status === "published" && (
                      <Link href={`/blog/${p.slug}`} target="_blank" className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white">
                        <ExternalLink className="h-3 w-3" /> View
                      </Link>
                    )}
                    <Link href={`/admin/blog?edit=${p.id}`} className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 text-[11px] font-semibold text-brand-bright hover:bg-brand/20">
                      <Pencil className="h-3 w-3" /> Edit
                    </Link>
                    <form action={deleteBlogPostAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2.5 py-1.5 text-[11px] font-semibold text-neon-red hover:bg-neon-red/20">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="neon-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              {editing ? <Pencil className="h-4 w-4 text-brand-bright" /> : <Plus className="h-4 w-4 text-neon-lime" />}
              {editing ? `Edit: ${editing.title}` : "New blog post"}
            </h2>
            <div className="mt-4">
              <AdminForm action={saveBlogPostAction} submitLabel={editing ? "Update post" : "Publish post"} className="space-y-3">
                {editing && <input type="hidden" name="id" value={editing.id} />}
                <label className="block">
                  <span className="label">Title</span>
                  <input name="title" required defaultValue={editing?.title ?? ""} className="input" placeholder="Market outlook for the week" />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">Slug (optional)</span>
                    <input name="slug" defaultValue={editing?.slug ?? ""} className="input font-mono text-xs" placeholder="auto-generated from title" />
                  </label>
                  <label className="block">
                    <span className="label">Author</span>
                    <input name="author" defaultValue={editing?.author ?? "VornexChain Desk"} className="input" />
                  </label>
                </div>
                <label className="block">
                  <span className="label">Excerpt</span>
                  <textarea name="excerpt" rows={2} defaultValue={editing?.excerpt ?? ""} className="input py-2 text-xs leading-relaxed" placeholder="Short summary shown on cards and in Telegram" />
                </label>
                <label className="block">
                  <span className="label">Content</span>
                  <textarea
                    name="content"
                    required
                    rows={10}
                    defaultValue={editing?.content ?? ""}
                    className="input min-h-[200px] py-3 font-mono text-xs leading-relaxed"
                    placeholder={"Write your article…\n\n## Heading\n- Bullet point\n> Quote"}
                  />
                </label>
                <ImageUpload name="cover_image" value={editing?.cover_image ?? ""} fallback="" label="Cover image (optional)" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">Status</span>
                    <select name="status" defaultValue={editing?.status ?? "published"} className="input">
                      <option value="published" className="bg-ink-900">Published</option>
                      <option value="draft" className="bg-ink-900">Draft</option>
                    </select>
                  </label>
                  {editing && (
                    <div className="flex items-end">
                      <Link href="/admin/blog" className="btn-ghost px-4 py-2.5 text-xs">Cancel editing</Link>
                    </div>
                  )}
                </div>
              </AdminForm>
            </div>
          </section>

          <section className="neon-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Send className="h-4 w-4 text-neon-cyan" /> Telegram channel auto-post
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              When a post is published, the platform sends the title, excerpt and link to your Telegram channel. Create a
              bot with @BotFather, add it as an admin of your channel and paste the bot token and channel ID (e.g. <span className="font-mono">@yourchannel</span> or <span className="font-mono">-100…</span>).
            </p>
            <div className="mt-4 space-y-4">
              <AdminForm action={saveTelegramSettingsAction} submitLabel="Save Telegram settings" className="space-y-3">
                <CheckRow name="telegram_enabled" label="Auto-post published blog posts to Telegram" checked={settings.telegram_enabled === "true"} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">Bot token</span>
                    <input name="telegram_bot_token" defaultValue={settings.telegram_bot_token || ""} className="input font-mono text-xs" placeholder="123456:ABC-DEF…" />
                  </label>
                  <label className="block">
                    <span className="label">Channel ID / @username</span>
                    <input name="telegram_channel_id" defaultValue={settings.telegram_channel_id || ""} className="input font-mono text-xs" placeholder="@vornexchain" />
                  </label>
                </div>
              </AdminForm>
              <div className="border-t border-white/[0.06] pt-4">
                <p className="label">Send a test message</p>
                <AdminForm action={testTelegramAction} submitLabel="Send test to channel" compact className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input name="telegram_bot_token" defaultValue={settings.telegram_bot_token || ""} className="input py-2 font-mono text-xs" placeholder="Bot token (uses saved value if blank)" />
                    <input name="telegram_channel_id" defaultValue={settings.telegram_channel_id || ""} className="input py-2 font-mono text-xs" placeholder="Channel ID" />
                  </div>
                </AdminForm>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
