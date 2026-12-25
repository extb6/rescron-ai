import { Gift, Pencil, Plus, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { FEATURES } from "@/lib/features";
import { getBonusRules } from "@/lib/bonuses";
import { money } from "@/lib/format";
import { BonusRuleForm, type BonusRuleValues } from "@/components/admin/BonusRuleForm";
import { deleteBonusRuleAction } from "@/app/actions/admin";

export const metadata = { title: "Admin · Bonuses" };
export const dynamic = "force-dynamic";

export default async function AdminBonusesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  await requireAdmin();
  const { edit } = await searchParams;
  const editId = Number(edit || 0);
  const [rules, totalsRes] = await Promise.all([
    getBonusRules(),
    sql<{ total_awarded: string; available: string; recipients: number }>(
      `SELECT COALESCE(SUM(amount),0)::text AS total_awarded,
              (SELECT COALESCE(SUM(amount),0)::text FROM bonus_rewards WHERE status = 'available') AS available,
              (SELECT COUNT(DISTINCT user_id)::int FROM bonus_rewards) AS recipients
       FROM bonus_rewards`,
    ),
  ]);
  const totals = totalsRes.rows[0];
  const features = FEATURES.map((f) => ({ slug: f.slug, name: f.name }));
  const editing = rules.find((r) => r.id === editId);

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Rewards engine</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Bonus setup</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Set up bonuses for every feature and SpotGride Bot. Rewards are credited to the user&apos;s bonus balance with a
          notification and branded email, and can be transferred to available balance anytime.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total bonuses awarded", value: money(Number(totals.total_awarded)) },
          { label: "Unclaimed bonus balance", value: money(Number(totals.available)) },
          { label: "Rewarded accounts", value: String(totals.recipients) },
        ].map((s) => (
          <div key={s.label} className="stat-tile neon-card p-5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</p>
            <p className="mt-2 font-mono text-2xl font-bold text-white num">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
        <section className="neon-card min-w-0 overflow-hidden">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Gift className="h-4 w-4 text-brand-bright" /> Active &amp; saved rules ({rules.length})</h2>
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Bonus</th>
                  <th className="py-2.5 font-medium">Feature</th>
                  <th className="py-2.5 font-medium">Trigger</th>
                  <th className="py-2.5 font-medium">Reward</th>
                  <th className="py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3">
                      <p className="font-medium text-white">{r.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{r.status ? "active" : "paused"}</p>
                    </td>
                    <td className="py-3 font-mono text-slate-300">{r.feature_slug}</td>
                    <td className="py-3 font-mono text-slate-400">{r.trigger_event.replace(/_/g, " ")}</td>
                    <td className="py-3 font-mono font-semibold text-neon-lime">
                      {r.reward_type === "percentage" ? `${r.percentage}%` : money(r.amount)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1">
                        <a href={`/admin/bonuses?edit=${r.id}`} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"><Pencil className="h-3.5 w-3.5" /></a>
                        <form action={deleteBonusRuleAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-neon-red"><Trash2 className="h-3.5 w-3.5" /></button>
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
            <Plus className="h-4 w-4 text-brand-bright" /> {editing ? "Update bonus rule" : "Create bonus rule"}
          </h2>
          <BonusRuleForm
            key={editing?.id ?? "newrule"}
            features={features}
            initial={editing}
            onDone={editing ? () => { window.location.href = "/admin/bonuses"; } : undefined}
          />
        </section>
      </div>
    </div>
  );
}
