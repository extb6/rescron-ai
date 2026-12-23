import Link from "next/link";
import { Check, Gift, Layers, Lock, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { FEATURES, FEATURE_BY_SLUG } from "@/lib/features";
import { getPlans, planAmountLabel, featureName, type Plan } from "@/lib/plans";
import { getUserReferralLevel } from "@/lib/bonuses";
import { money, statusColor } from "@/lib/format";
import { daysRemaining, progressPct } from "@/lib/profit";
import { PlanActivateForm } from "@/components/app/PlanActivateForm";

export const metadata = { title: "Feature Plans" };
export const dynamic = "force-dynamic";

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string }>;
}) {
  const user = await requireUser();
  const controls = await getControls();
  const { feature } = await searchParams;
  const activeFeature = feature && FEATURE_BY_SLUG.has(feature) ? feature : "all";

  const [plans, levelInfo, actsRes, histRes] = await Promise.all([
    getPlans(activeFeature === "all" ? undefined : activeFeature),
    getUserReferralLevel(user.id),
    sql<{
      id: number; capital: number; profit: number; expires_at: string; created_at: string;
      status: string; plan_name: string; feature_slug: string;
    }>(
      `SELECT a.id, a.capital::float8 AS capital, a.profit::float8 AS profit, a.expires_at, a.created_at,
              a.status, p.name AS plan_name, p.feature_slug
       FROM plan_activations a JOIN plans p ON p.id = a.plan_id
       WHERE a.user_id = $1 ORDER BY a.created_at DESC LIMIT 20`,
      [user.id],
    ),
    sql<{ id: number; plan_name: string; profit: number; profit_percent: number }>(
      `SELECT h.id, p.name AS plan_name, h.profit::float8 AS profit, h.profit_percent::float8 AS profit_percent
       FROM plan_histories h JOIN plans p ON p.id = h.plan_id
       WHERE h.user_id = $1 ORDER BY h.id DESC LIMIT 12`,
      [user.id],
    ),
  ]);

  const levelName = levelInfo.current?.name;
  const level = levelInfo.current?.level ?? 0;

  return (
    <div className="space-y-8">
      {!controls.plans_enabled && <PausedNotice feature="Feature plan activations" />}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">Investment plans</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Feature Plans</h1>
          <p className="mt-1 text-sm text-slate-400">
            Activate plans across every feature. Higher referral levels unlock premium allocations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Balance</p>
            <p className="font-mono text-lg font-bold text-white">{money(user.balance)}</p>
          </div>
          <div className="rounded-xl border border-brand/25 bg-brand/10 px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Referral level</p>
            <p className="font-mono text-lg font-bold text-brand-bright">L{level}{levelName ? ` · ${levelName}` : ""}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <a
          href="/app/plans"
          className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${activeFeature === "all" ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}
        >
          All features
        </a>
        {FEATURES.map((f) => (
          <a
            key={f.slug}
            href={`/app/plans?feature=${f.slug}`}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${activeFeature === f.slug ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}
          >
            {f.name}
          </a>
        ))}
      </div>

      {plans.length === 0 ? (
        <div className="neon-card py-12 text-center">
          <Layers className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">No plans configured for this feature yet.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p: Plan) => {
            const FeatureIcon = FEATURE_BY_SLUG.get(p.feature_slug)?.icon ?? Layers;
            const locked = level < p.required_referral_level;
            return (
              <div key={p.id} className={`neon-card flex flex-col ${locked ? "opacity-90" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/40">
                      {p.icon ? (
                        <img src={p.icon} alt="" className="h-9 w-9 object-contain" />
                      ) : (
                        <FeatureIcon className="h-5 w-5 text-brand-bright" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">{p.name}</h2>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{featureName(p.feature_slug)}</p>
                    </div>
                  </div>
                  {p.required_referral_level > 0 ? (
                    <span className={`badge shrink-0 ${locked ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"}`}>
                      <Lock className="mr-1 inline h-3 w-3" /> L{p.required_referral_level}
                    </span>
                  ) : (
                    <span className="badge shrink-0 border-brand/30 bg-brand/10 text-brand-bright">Open</span>
                  )}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-slate-400">{p.tagline || p.description}</p>
                <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3.5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">
                    {p.amount_type === "fixed" ? "Fixed amount" : "Allocation range"}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white num">{planAmountLabel(p)}</p>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-400">
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-neon-lime" /> {p.duration}-day cycle · {p.daily_min}–{p.daily_max}% daily return</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-neon-lime" /> Full capital returned at cycle end</li>
                  <li className="flex items-center gap-2"><Gift className="h-3.5 w-3.5 text-neon-violet" /> Eligible for activation bonuses</li>
                </ul>
                <div className="mt-auto">
                  <PlanActivateForm plan={p} balance={user.balance} userLevel={level} levelName={levelName} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="neon-card">
          <h2 className="text-sm font-semibold text-white">Your active &amp; past plans</h2>
          {actsRes.rows.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">No plan activations yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {actsRes.rows.map((a) => {
                const active = a.status === "active";
                return (
                  <div key={a.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{a.plan_name}</p>
                        <p className="font-mono text-[10px] text-slate-500">{featureName(a.feature_slug)}</p>
                      </div>
                      <span className={`badge ${statusColor(a.status)}`}>{a.status}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                        <p className="font-mono text-sm text-white">{money(a.capital)}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Capital</p>
                      </div>
                      <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                        <p className="font-mono text-sm text-neon-lime">+{money(a.profit)}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Earned</p>
                      </div>
                      <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                        <p className="font-mono text-sm text-white">{active ? `${daysRemaining(a.expires_at)}d` : "—"}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500">Remaining</p>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full ${active ? "bg-gradient-to-r from-brand to-neon-violet" : "bg-neon-lime/60"}`} style={{ width: `${active ? progressPct(a.created_at, a.expires_at) : 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-neon-lime" /> Latest earnings
          </h2>
          {histRes.rows.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">Daily earnings will appear here once your plans start running.</p>
          ) : (
            <div className="mt-4 divide-y divide-white/5">
              {histRes.rows.map((h) => (
                <div key={h.id} className="flex items-center justify-between py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-200">{h.plan_name}</p>
                    <p className="font-mono text-[11px] text-neon-cyan">{h.profit_percent.toFixed(2)}% daily return</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-neon-lime">+{money(h.profit)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="text-center text-xs text-slate-500">
        Need a higher level? <Link href="/app/referrals" className="text-brand-bright hover:underline">Grow your referral network</Link> to unlock premium plans.
      </p>
    </div>
  );
}
