import { getSettings } from "@/lib/settings";
import { parseHomepage } from "@/lib/site-config";
import { saveHomepageAction } from "@/app/actions/site";
import { AdminForm } from "@/components/admin/AdminForm";

export const metadata = { title: "Admin · Homepage Editor" };
export const dynamic = "force-dynamic";

function rowsFor<T>(items: T[], min: number, cap: number) {
  return Math.min(cap, Math.max(min, items.length + 1));
}

export default async function AdminHomepagePage() {
  const settings = await getSettings();
  const c = parseHomepage(settings);

  const heroCount = rowsFor(c.heroWords, 4, 8);
  const featureCount = rowsFor(c.features, 3, 8);
  const statCount = rowsFor(c.stats, 3, 6);
  const whyCount = rowsFor(c.whyChoose, 6, 12);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Website content</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Homepage editor</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Edit the hero, intro, video, plan section headings, SpotGride Bots copy, why-choose cards and closing call to
          action. Changes go live on the next page load.
        </p>
      </div>

      <AdminForm action={saveHomepageAction} className="space-y-6">
        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Hero</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Kicker (small text above heading)</span>
              <input name="heroKicker" defaultValue={c.heroKicker} className="input" />
            </label>
            <label className="block">
              <span className="label">Heading first line</span>
              <input name="heroHeading" required defaultValue={c.heroHeading} className="input" />
            </label>
            <label className="block">
              <span className="label">Primary button label</span>
              <input name="primaryCta" defaultValue={c.primaryCta} className="input" />
            </label>
            <label className="block">
              <span className="label">Secondary button label</span>
              <input name="secondaryCta" defaultValue={c.secondaryCta} className="input" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="label">Hero subtitle</span>
            <textarea name="heroSubtitle" rows={3} defaultValue={c.heroSubtitle} className="input min-h-[90px] py-3 leading-relaxed" />
          </label>
          <div className="mt-5">
            <p className="label">Animated hero words</p>
            <div className="space-y-2">
              {Array.from({ length: heroCount }).map((_, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[140px_1fr]">
                  <input name={`hero_word_${i}`} defaultValue={c.heroWords[i]?.word ?? ""} className="input py-2 text-xs" placeholder={`Word ${i + 1}`} />
                  <input name={`hero_caption_${i}`} defaultValue={c.heroWords[i]?.caption ?? ""} className="input py-2 text-xs" placeholder="Caption shown under the slides" />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {Array.from({ length: featureCount }).map((_, i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">Feature {i + 1}</p>
                <input name={`feature_title_${i}`} defaultValue={c.features[i]?.title ?? ""} className="input py-2 text-xs" placeholder="Title" />
                <input name={`feature_body_${i}`} defaultValue={c.features[i]?.body ?? ""} className="input mt-2 py-2 text-xs" placeholder="Short description" />
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {Array.from({ length: statCount }).map((_, i) => (
              <div key={i} className="grid grid-cols-[90px_1fr] gap-2">
                <input name={`stat_value_${i}`} defaultValue={c.stats[i]?.value ?? ""} className="input py-2 text-xs" placeholder="$50B+" />
                <input name={`stat_label_${i}`} defaultValue={c.stats[i]?.label ?? ""} className="input py-2 text-xs" placeholder="Daily Volume" />
              </div>
            ))}
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Intro &amp; video</h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="label">Intro paragraph</span>
              <textarea name="intro" rows={3} defaultValue={c.intro} className="input min-h-[90px] py-3 leading-relaxed" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Video URL</span>
                <input name="videoUrl" defaultValue={c.videoUrl} className="input" placeholder="https://www.youtube.com/watch?v=..." />
              </label>
              <label className="block">
                <span className="label">Video label / title</span>
                <input name="videoTitle" defaultValue={c.videoTitle} className="input" />
              </label>
            </div>
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Auto trading plans section</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Eyebrow</span>
              <input name="plansEyebrow" defaultValue={c.plansEyebrow} className="input" />
            </label>
            <label className="block">
              <span className="label">Section title</span>
              <input name="plansTitle" defaultValue={c.plansTitle} className="input" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="label">Subtitle</span>
            <textarea name="plansSubtitle" rows={2} defaultValue={c.plansSubtitle} className="input py-3 leading-relaxed" />
          </label>
          <label className="mt-4 block">
            <span className="label">Footnote (shown under the plans grid)</span>
            <textarea name="plansFootnote" rows={2} defaultValue={c.plansFootnote} className="input py-3 leading-relaxed" />
          </label>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">SpotGride Bots section</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Section title</span>
              <input name="botsTitle" defaultValue={c.botsTitle} className="input" />
            </label>
            <label className="block">
              <span className="label">Subtitle</span>
              <input name="botsSubtitle" defaultValue={c.botsSubtitle} className="input" />
            </label>
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Why choose section</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Title</span>
              <input name="whyTitle" defaultValue={c.whyTitle} className="input" />
            </label>
            <label className="block">
              <span className="label">Subtitle</span>
              <input name="whySubtitle" defaultValue={c.whySubtitle} className="input" />
            </label>
          </div>
          <div className="mt-5 space-y-2">
            {Array.from({ length: whyCount }).map((_, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[220px_1fr]">
                <input name={`why_title_${i}`} defaultValue={c.whyChoose[i]?.title ?? ""} className="input py-2 text-xs" placeholder={`Card ${i + 1} title`} />
                <input name={`why_body_${i}`} defaultValue={c.whyChoose[i]?.body ?? ""} className="input py-2 text-xs" placeholder="Description" />
              </div>
            ))}
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Closing call to action</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Title</span>
              <input name="ctaTitle" defaultValue={c.ctaTitle} className="input" />
            </label>
            <label className="block">
              <span className="label">Button label</span>
              <input name="ctaButton" defaultValue={c.ctaButton} className="input" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="label">Body</span>
            <textarea name="ctaBody" rows={2} defaultValue={c.ctaBody} className="input py-3 leading-relaxed" />
          </label>
        </section>
      </AdminForm>
    </div>
  );
}
