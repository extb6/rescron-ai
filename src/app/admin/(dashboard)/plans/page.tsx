import { Layers, Pencil, Plus, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { FEATURES } from "@/lib/features";
import { TRADE_SECTORS } from "@/lib/sectors";
import { getReferralLevels } from "@/lib/bonuses";
import { money } from "@/lib/format";
import { PlanForm, type PlanValues } from "@/components/admin/PlanForm";
import { BotForm, type BotValues } from "@/components/admin/BotForm";
import { deletePlanAction, toggleBotAction } from "@/app/actions/admin";

export const metadata = { title: "Admin · Plans & Bots" };
export const dynamic = "force-dynamic";

export default async function AdminPlansPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; edit?: string }>;
}) {
  await requireAdmin();
  const { tab, edit } = await searchParams;
  const activeTab = tab === "bots" ? "bots" : "plans";
  const editId = Number(edit || 0);

  const [plansRes, botsRes, levels] = await Promise.all([
    sql<PlanValues>(
      `SELECT id, feature_slug, name, tagline, description, amount_type,
              min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
              fixed_amount::float8 AS fixed_amount, duration,
              daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              unlock_level, payout_frequency, icon, status
       FROM plans ORDER BY feature_slug ASC, unlock_level ASC, id ASC`,
    ),
    sql<BotValues>(
      `SELECT id, name, tagline, daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              min::float8 AS min, max::float8 AS max, duration, color, logo, unlock_level
       FROM bots ORDER BY id ASC`,
    ),
    getReferralLevels(),
  ]);
  const sectorSlugs = new Set(TRADE_SECTORS.map((s) => s.slug));
  const features = [
    ...TRADE_SECTORS.map((s) => ({ slug: s.slug, name: s.name })),
    ...FEATURES.filter((f) => !sectorSlugs.has(f.slug)).map((f) => ({ slug: f.slug, name: f.name })),
  ];
  const levelOptions = levels.map((l) => ({ level: l.level, name: l.name }));
  const editingPlan = plansRes.rows.find((p) => p.id === editId);
  const editingBot = botsRes.rows.find((b) => b.id === editId);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Plan configuration</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Plans &amp; SpotGride Bots</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Configure amounts, payout frequency (daily, weekly or monthly), the loyalty level a plan unlocks automatically and custom icons.
          Referral levels never lock plans — they are rewards users earn by activating plans or completing missions.
        </p>
      </div>

      <div className="flex gap-2">
        <a href="/admin/plans?tab=plans" className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${activeTab === "plans" ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}>
          Feature plans ({plansRes.rows.length})
        </a>
        <a href="/admin/plans?tab=bots" className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${activeTab === "bots" ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}>
          SpotGride Bots ({botsRes.rows.length})
        </a>
      </div>

      {activeTab === "plans" ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
          <section className="neon-card min-w-0 overflow-hidden">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Layers className="h-4 w-4 text-brand-bright" /> Feature plans</h2>
            <div className="mt-4 overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    <th className="py-2.5 font-medium">Plan</th>
                    <th className="py-2.5 font-medium">Amount</th>
                    <th className="py-2.5 font-medium">Cycle / Payout</th>
                    <th className="py-2.5 font-medium">Unlocks</th>
                    <th className="py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {plansRes.rows.map((p) => (
                    <tr key={p.id} className="border-b border-white/[0.04] last:border-0">
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <img src={p.icon || "/brand/vornex-mark.png"} alt="" className="h-8 w-8 rounded-lg border border-white/10 bg-black/40 object-contain p-1" />
                          <div>
                            <p className="font-medium text-white">{p.name}</p>
                            <p className="font-mono text-[10px] text-slate-500">{p.feature_slug} · {p.status ? "active" : "paused"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-slate-200">
                        {p.amount_type === "fixed" ? money(p.fixed_amount) : `${money(p.min_amount)} – ${money(p.max_amount)}`}
                        <span className="block font-sans text-[10px] text-slate-500">{p.amount_type}</span>
                      </td>
                      <td className="py-3 font-mono text-slate-300">
                        {p.duration}d · {p.daily_min}–{p.daily_max}%
                        <span className="block font-sans text-[10px] uppercase tracking-wider text-slate-500">{p.payout_frequency} payouts</span>
                      </td>
                      <td className="py-3">
                        {p.unlock_level > 0 ? (
                          <span className="badge border-neon-violet/30 bg-neon-violet/10 text-neon-violet">Unlocks L{p.unlock_level}</span>
                        ) : (
                          <span className="badge border-white/10 bg-white/5 text-slate-400">Open</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1">
                          <a href={`/admin/plans?tab=plans&edit=${p.id}`} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white" title="Edit plan"><Pencil className="h-3.5 w-3.5" /></a>
                          <form action={deletePlanAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <button type="submit" className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-neon-red" title="Delete plan"><Trash2 className="h-3.5 w-3.5" /></button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="neon-card h-fit">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
              <Plus className="h-4 w-4 text-brand-bright" /> {editingPlan ? "Update plan" : "Create feature plan"}
            </h2>
            <PlanForm
              key={editingPlan?.id ?? "new"}
              features={features}
              levels={levelOptions}
              initial={editingPlan}
              onDone={editingPlan ? () => { window.location.href = "/admin/plans?tab=plans"; } : undefined}
            />
          </section>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="neon-card min-w-0 overflow-hidden">
            <h2 className="text-sm font-semibold text-white">SpotGride Bot plans</h2>
            <div className="mt-4 space-y-3">
              {botsRes.rows.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex items-center gap-3">
                    <img src={b.logo || "/brand/vornex-mark.png"} alt="" className="h-10 w-10 rounded-xl border border-white/10 bg-ink-950 object-contain p-1" />
                    <div>
                      <p className="text-sm font-semibold text-white">{b.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {money(b.min)}–{money(b.max)} · {b.duration}d · {b.daily_min}–{b.daily_max}%/d · {b.unlock_level > 0 ? `Unlocks L${b.unlock_level}` : "Open"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={`/admin/plans?tab=bots&edit=${b.id}`} className="btn-ghost px-3 py-1.5 text-[11px]"><Pencil className="h-3 w-3" /> Edit</a>
                    <form action={toggleBotAction}>
                      <input type="hidden" name="id" value={b.id} />
                      <button type="submit" className="badge border-white/10 bg-white/5 text-slate-300">Toggle</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="neon-card h-fit">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
              <Plus className="h-4 w-4 text-brand-bright" /> {editingBot ? "Update SpotGride Bot" : "Create SpotGride Bot"}
            </h2>
            <BotForm
              key={editingBot?.id ?? "newbot"}
              levels={levelOptions}
              initial={editingBot}
              onDone={editingBot ? () => { window.location.href = "/admin/plans?tab=bots"; } : undefined}
            />
          </section>
        </div>
      )}
    </div>
  );
}
