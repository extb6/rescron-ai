import Link from "next/link";
import { HelpCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { getAllFaqs } from "@/lib/blog";
import { deleteFaqAction, saveFaqAction } from "@/app/actions/content";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";

export const metadata = { title: "Admin · FAQs" };
export const dynamic = "force-dynamic";

export default async function AdminFaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const faqs = await getAllFaqs();
  const editId = Number(edit || 0);
  const editing = faqs.find((f) => f.id === editId);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Content</p>
        <h1 className="mt-1 text-2xl font-bold text-white">FAQs</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Manage the public FAQ page and the FAQ section shown above the blog slider. Use “Show on site” to pick which
          questions appear on the homepage and other pages.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="neon-card min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <HelpCircle className="h-4 w-4 text-brand-bright" /> {faqs.length} questions
          </h2>
          <div className="mt-4 space-y-2.5">
            {faqs.length === 0 && <p className="text-sm text-slate-500">No FAQs yet.</p>}
            {faqs.map((f) => (
              <div key={f.id} className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{f.question}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{f.answer}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-400">{f.category}</span>
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-500">sort {f.sort}</span>
                      {f.show_on_site && <span className="rounded-md border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] text-brand-bright">on site</span>}
                      {!f.status && <span className="rounded-md border border-neon-amber/30 bg-neon-amber/10 px-2 py-0.5 text-[10px] text-neon-amber">hidden</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Link href={`/admin/faqs?edit=${f.id}`} className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 text-[11px] font-semibold text-brand-bright hover:bg-brand/20">
                      <Pencil className="h-3 w-3" /> Edit
                    </Link>
                    <form action={deleteFaqAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2.5 py-1.5 text-[11px] font-semibold text-neon-red hover:bg-neon-red/20">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="neon-card self-start">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            {editing ? <Pencil className="h-4 w-4 text-brand-bright" /> : <Plus className="h-4 w-4 text-neon-lime" />}
            {editing ? "Edit question" : "Add a question"}
          </h2>
          <div className="mt-4">
            <AdminForm action={saveFaqAction} submitLabel={editing ? "Update FAQ" : "Create FAQ"} className="space-y-3">
              {editing && <input type="hidden" name="id" value={editing.id} />}
              <label className="block">
                <span className="label">Question</span>
                <input name="question" required defaultValue={editing?.question ?? ""} className="input" placeholder="How do auto trading plans work?" />
              </label>
              <label className="block">
                <span className="label">Answer</span>
                <textarea name="answer" required rows={5} defaultValue={editing?.answer ?? ""} className="input min-h-[120px] py-3 leading-relaxed" />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Category</span>
                  <input name="category" defaultValue={editing?.category ?? "General"} className="input" placeholder="Getting started" />
                </label>
                <label className="block">
                  <span className="label">Sort order</span>
                  <input name="sort" type="number" step="1" defaultValue={String(editing?.sort ?? 0)} className="input font-mono" />
                </label>
              </div>
              <CheckRow name="status" label="Active (visible on the FAQ page)" checked={editing ? editing.status : true} />
              <CheckRow name="show_on_site" label="Show on site (homepage & page FAQ section)" hint="Only the first few active questions marked for site display appear in the shared FAQ section." checked={editing ? editing.show_on_site : true} />
              {editing && (
                <Link href="/admin/faqs" className="btn-ghost inline-flex px-4 py-2 text-xs">Cancel editing</Link>
              )}
            </AdminForm>
          </div>
        </section>
      </div>
    </div>
  );
}
