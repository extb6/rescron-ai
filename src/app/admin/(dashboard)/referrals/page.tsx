import { Gift, Pencil, Plus, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getReferralLevels, getBonusSummary } from "@/lib/bonuses";
import { getSettings } from "@/lib/settings";
import { money } from "@/lib/format";
import { ReferralLevelForm, type ReferralLevelValues } from "@/components/admin/ReferralLevelForm";
import { deleteReferralLevelAction } from "@/app/actions/admin";

export const metadata = { title: "Admin · Referral Levels" };
export const dynamic = "force-dynamic";

export default async function AdminReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  await requireAdmin();
  const { edit } = await searchParams;
  const editId = Number(edit || 0);
  const [levels, settings, topRes, totalRes] = await Promise.all([
    getReferralLevels(),
    getSettings(),
    sql<{ id: number; name: string; username: string; email: string; referral_code: string; count: number; referral_level: number }>(
      `SELECT u.id, u.name, u.username, u.email, u.referral_code, u.referral_level,
              (SELECT COUNT(*)::int FROM users r WHERE r.referred_by = u.id) AS count
       FROM users u ORDER BY count DESC, u.id ASC LIMIT 10`,
    ),
    sql<{ total_referrals: number; total_earned: string }>(
      `SELECT (SELECT COUNT(*)::int FROM users WHERE referred_by IS NOT NULL) AS total_referrals,
              (SELECT COALESCE(SUM(amount),0)::text FROM bonus_rewards WHERE category = 'referral') AS total_earned`,
    ),
  ]);
  const editing = levels.find((l) => l.id === editId);
  const totals = totalRes.rows[0];

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Affiliate program</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Referral levels &amp; rewards</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Define referral milestones, one-time level bonuses and the first-deposit commission. Users can track their
          level tree and transfer referral earnings to their available balance anytime.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total referred accounts", value: String(totals.total_referrals) },
          { label: "Referral rewards issued", value: money(Number(totals.total_earned)) },
          { label: "First-deposit commission", value: `${settings.referral_pct || "5"}%` },
        ].map((s) => (
          <div key={s.label} className="stat-tile neon-card p-5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</p>
            <p className="mt-2 font-mono text-2xl font-bold text-white num">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 space-y-6">
          <section className="neon-card min-w-0 overflow-hidden">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Gift className="h-4 w-4 text-brand-bright" /> Levels ({levels.length})</h2>
            <div className="mt-4 overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    <th className="py-2.5 font-medium">Level</th>
                    <th className="py-2.5 font-medium">Referrals</th>
                    <th className="py-2.5 font-medium">Bonus</th>
                    <th className="py-2.5 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((l) => (
                    <tr key={l.id} className="border-b border-white/[0.04] last:border-0">
                      <td className="py-3">
                        <p className="font-medium text-white">L{l.level} · {l.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">{l.description}</p>
                      </td>
                      <td className="py-3 font-mono text-slate-300">{l.min_referrals}+</td>
                      <td className="py-3 font-mono font-semibold text-neon-lime">{money(l.bonus_amount)}</td>
                      <td className="py-3"><span className={`badge ${l.status ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-white/10 bg-white/5 text-slate-400"}`}>{l.status ? "active" : "paused"}</span></td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1">
                          <a href={`/admin/referrals?edit=${l.id}`} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"><Pencil className="h-3.5 w-3.5" /></a>
                          <form action={deleteReferralLevelAction}>
                            <input type="hidden" name="id" value={l.id} />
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

          <section className="neon-card min-w-0 overflow-hidden">
            <h2 className="text-sm font-semibold text-white">Top referrers</h2>
            <div className="mt-4 overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[500px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                    <th className="py-2.5 font-medium">Member</th>
                    <th className="py-2.5 font-medium">Code</th>
                    <th className="py-2.5 font-medium">Level</th>
                    <th className="py-2.5 text-right font-medium">Referrals</th>
                  </tr>
                </thead>
                <tbody>
                  {topRes.rows.map((u) => (
                    <tr key={u.id} className="border-b border-white/[0.04] last:border-0">
                      <td className="py-3"><p className="text-white">{u.name}</p><p className="font-mono text-[10px] text-slate-500">{u.email}</p></td>
                      <td className="py-3 font-mono text-brand-bright">{u.referral_code}</td>
                      <td className="py-3"><span className="badge border-brand/30 bg-brand/10 text-brand-bright">L{u.referral_level}</span></td>
                      <td className="py-3 text-right font-mono text-white">{u.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="neon-card h-fit min-w-0">
          <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
            <Plus className="h-4 w-4 text-brand-bright" /> {editing ? "Update referral level" : "Create referral level"}
          </h2>
          <ReferralLevelForm
            key={editing?.id ?? "newlevel"}
            initial={editing}
            onDone={editing ? () => { window.location.href = "/admin/referrals"; } : undefined}
          />
          <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            First-deposit commission is configured in <a className="text-brand-bright hover:underline" href="/admin/settings">Fees &amp; Limits</a>.
            Level bonuses are paid automatically once a user reaches the referral threshold.
          </p>
        </section>
      </div>
    </div>
  );
}
