import Link from "next/link";
import { ArrowRight, Gift, Sparkles, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getBonusSummary } from "@/lib/bonuses";
import { money, statusLabel } from "@/lib/format";
import { featureName } from "@/lib/plans";
import { settleBonusesFormAction } from "@/app/actions/rewards";
import { SubmitButton } from "@/components/app/SubmitButton";
import { StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Bonuses & Rewards" };
export const dynamic = "force-dynamic";

type RewardRow = {
  id: number;
  category: string;
  feature_slug: string;
  title: string;
  description: string;
  amount: number;
  status: string;
};

export default async function BonusesPage() {
  const user = await requireUser();
  const [summary, rewardsRes] = await Promise.all([
    getBonusSummary(user.id),
    sql<RewardRow>(
      `SELECT id, category, feature_slug, title, description, amount::float8 AS amount, status
       FROM bonus_rewards WHERE user_id = $1 ORDER BY
         CASE WHEN status = 'available' THEN 0 ELSE 1 END, id DESC LIMIT 150`,
      [user.id],
    ),
  ]);
  const rewards = rewardsRes.rows;
  const available = rewards.filter((r) => r.status === "available");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Bonus balance" value={money(summary.bonusBalance)} icon={Gift} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" sub="Available to transfer" />
        <StatTile label="Total rewards earned" value={money(summary.totalEarned)} icon={Sparkles} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="All-time bonuses" />
        <StatTile label="Transferred to balance" value={money(summary.totalTransferred)} icon={Wallet} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="Moved to wallet" />
        <StatTile label="Ready to transfer" value={String(summary.availableCount)} icon={ArrowRight} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" sub="Rewards unlocked" />
      </div>

      {summary.bonusBalance > 0 && (
        <div className="neon-card flex flex-col items-start justify-between gap-4 border-neon-violet/25 bg-gradient-to-r from-neon-violet/10 via-ink-900 to-ink-900 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-white">Your bonus balance is ready to use</p>
            <p className="mt-1 text-xs text-slate-400">
              Move {money(summary.bonusBalance)} into your available balance instantly. No waiting, no restrictions.
            </p>
          </div>
          <form action={settleBonusesFormAction}>
            <input type="hidden" name="scope" value="all" />
            <SubmitButton className="btn-primary shrink-0 px-5 py-2.5 text-xs" pendingText="Transferring…">
              <Wallet className="h-3.5 w-3.5" /> Transfer all to balance
            </SubmitButton>
          </form>
        </div>
      )}

      <div className="neon-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">All bonus rewards</h2>
            <p className="mt-0.5 text-xs text-slate-500">Every bonus from plans, deposits, referrals and milestones.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">{rewards.length} entries</span>
            <Link href="/app/plans" className="btn-ghost px-3.5 py-2 text-[11px]">
              Browse feature plans <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        {rewards.length === 0 ? (
          <div className="mt-8 flex flex-col items-center text-center">
            <Gift className="h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">No bonuses yet.</p>
            <p className="mt-1 text-xs text-slate-500">Activate a plan, make your first deposit or invite friends to start earning.</p>
            <Link href="/app/plans" className="btn-primary mt-5 px-4 py-2 text-xs">Explore plans</Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/5">
            {rewards.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    r.status === "available"
                      ? "border-neon-violet/30 bg-neon-violet/10 text-neon-violet"
                      : "border-white/10 bg-white/5 text-slate-400"
                  }`}>
                    <Gift className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{r.title}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {r.description || (r.feature_slug ? featureName(r.feature_slug) : r.category)}
                      {" · "}
                      <span className="uppercase tracking-wider">{r.category}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-neon-lime">+{money(r.amount)}</span>
                  <span className={`badge ${r.status === "available" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-white/10 bg-white/5 text-slate-400"}`}>
                    {statusLabel(r.status)}
                  </span>
                  {r.status === "available" && (
                    <form action={settleBonusesFormAction}>
                      <input type="hidden" name="reward_ids" value={String(r.id)} />
                      <SubmitButton className="btn-ghost px-3 py-1.5 text-[11px]" pendingText="Sending…">
                        Transfer
                      </SubmitButton>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {available.length > 0 && (
        <p className="text-center text-[11px] text-slate-500">
          Bonus rewards are credited to your bonus balance and can be moved to your available balance at any time.
        </p>
      )}
    </div>
  );
}
