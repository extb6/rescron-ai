import Link from "next/link";
import { ArrowRight, Layers, Lock } from "lucide-react";
import { sql } from "@/lib/db";
import { getSectorSettings, getPlans, featureName, type Plan } from "@/lib/plans";
import { LEVEL_OPTIONS, TRADE_SECTORS } from "@/lib/sectors";
import { saveSectorAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";

export const metadata = { title: "Admin · Trade Sectors" };
export const dynamic = "force-dynamic";

export default async function AdminSectorsPage() {
  const [rows, plans] = await Promise.all([
    getSectorSettings(),
    getPlans().catch(() => []),
  ]);
  const rowBySlug = new Map(rows.map((r) => [r.slug, r]));
  const plansBySlug = new Map<string, Plan[]>();
  for (const p of plans) {
    const list = plansBySlug.get(p.feature_slug);
    if (list) list.push(p);
    else plansBySlug.set(p.feature_slug, [p]);
  }

  const totalPlans = plans.length;

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Sector configuration</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Trade sectors</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Each sector powers its own frontend page at <span className="font-mono text-slate-300">/sectors/&lt;slug&gt;</span> and
          groups its auto trading plans. Set the sector description, required loyalty level and availability. Plans
          themselves are managed in <Link href="/admin/plans" className="text-brand-bright hover:underline">Plans &amp; Bots</Link>.
        </p>
        <p className="mt-2 text-xs text-slate-500">{totalPlans} plans configured across {TRADE_SECTORS.length} sectors.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {TRADE_SECTORS.map((sector) => {
          const row = rowBySlug.get(sector.slug);
          const list = plansBySlug.get(sector.slug) ?? [];
          const Icon = sector.icon;
          const minLevel = row?.min_level ?? sector.minLevel;
          return (
            <section key={sector.slug} className="neon-card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10" style={{ background: `${sector.accent}1f`, color: sector.accent }}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-white">{row?.name || sector.name}</h2>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">/sectors/{sector.slug}</p>
                  </div>
                </div>
                <Link href={`/sectors/${sector.slug}`} target="_blank" className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-brand-bright hover:underline">
                  View page <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className={`badge ${minLevel > 0 ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"}`}>
                  {minLevel > 0 ? <><Lock className="mr-1 inline h-3 w-3" /> Level {minLevel}+</> : "Open to all"}
                </span>
                <span className={`badge ${row?.status === false ? "border-neon-red/30 bg-neon-red/10 text-neon-red" : "border-white/10 bg-white/5 text-slate-300"}`}>
                  {row?.status === false ? "Hidden" : "Published"}
                </span>
                <span className="badge border-brand/25 bg-brand/10 text-brand-bright">
                  <Layers className="mr-1 inline h-3 w-3" /> {list.length} plan{list.length === 1 ? "" : "s"}
                </span>
              </div>

              {list.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {list.map((p) => (
                    <span key={p.id} className="rounded-lg border border-white/10 bg-black/25 px-2.5 py-1 text-[10px] text-slate-400">
                      {p.name} · {p.daily_min}–{p.daily_max}%
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <AdminForm action={saveSectorAction} compact className="space-y-3">
                  <input type="hidden" name="slug" value={sector.slug} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="label">Sector name</span>
                      <input name="name" required defaultValue={row?.name || sector.name} className="input py-2 text-xs" />
                    </label>
                    <label className="block">
                      <span className="label">Required loyalty level</span>
                      <select name="min_level" defaultValue={String(minLevel)} className="input py-2 text-xs">
                        {LEVEL_OPTIONS.map((lvl) => (
                          <option key={lvl} value={lvl} className="bg-ink-900">
                            {lvl === 0 ? "Open to all levels" : `Level ${lvl}+ required`}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block">
                    <span className="label">Tagline</span>
                    <input name="tagline" defaultValue={row?.tagline || sector.tagline} className="input py-2 text-xs" />
                  </label>
                  <label className="block">
                    <span className="label">Description</span>
                    <textarea name="description" rows={3} defaultValue={row?.description || sector.description} className="input py-2 text-xs leading-relaxed" />
                  </label>
                  <CheckRow name="status" label="Publish sector" hint="Hidden sectors are removed from navigation and the sector index." checked={row?.status !== false} />
                </AdminForm>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
