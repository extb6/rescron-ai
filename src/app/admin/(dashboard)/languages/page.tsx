import { Globe2, Languages } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { LANGUAGES } from "@/lib/languages";
import { saveLanguagesAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { LanguageGrid } from "@/components/admin/LanguageGrid";

export const metadata = { title: "Admin · Languages" };
export const dynamic = "force-dynamic";

export default async function AdminLanguagesPage() {
  const s = await getSettings();
  const enabled = s.languages_enabled !== "false";
  const disabled = (s.disabled_languages || "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Localization</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl">
          <Globe2 className="h-6 w-6 text-brand-bright" /> Languages
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Choose which languages appear in the site language switcher. Visitors can translate the public pages
          instantly; the admin area always stays in English. Disabled languages are hidden from both desktop and
          mobile menus.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="neon-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Total languages</p>
          <p className="mt-1 text-2xl font-bold text-white">{LANGUAGES.length}</p>
        </div>
        <div className="neon-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Active</p>
          <p className="mt-1 text-2xl font-bold text-neon-lime">{Math.max(0, LANGUAGES.length - disabled.length)}</p>
        </div>
        <div className="neon-card p-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Switcher</p>
          <p className={`mt-1 text-lg font-bold ${enabled ? "text-neon-lime" : "text-neon-red"}`}>
            {enabled ? "Enabled" : "Disabled"}
          </p>
        </div>
      </div>

      <AdminForm action={saveLanguagesAction} className="space-y-5">
        <section className="neon-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-brand-bright" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Switcher settings</h2>
          </div>
          <CheckRow
            name="languages_enabled"
            label="Enable the language switcher"
            hint="Shows the flag dropdown in the navbar and mobile menu. When off, the site is displayed in English only."
            checked={enabled}
          />
          <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
            English is the source language and cannot be disabled. Translations are generated on the fly and cached;
            user-generated content inside the dashboard, admin pages and form inputs is never translated.
          </div>
        </section>

        <section className="neon-card space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Available languages</h2>
            <span className="text-[11px] text-slate-500">Tick a language to make it available</span>
          </div>
          <LanguageGrid languages={LANGUAGES} disabled={disabled} />
        </section>
      </AdminForm>
    </div>
  );
}
