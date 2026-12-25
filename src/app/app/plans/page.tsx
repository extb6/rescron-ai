import Link from "next/link";
import { Check, Gift, Layers, Lock, Sparkles, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { getPlans, getSectorSettings, planAmountLabel, featureName, payoutFrequencyLabel, type Plan } from "@/lib/plans";
import { getUserReferralLevel } from "@/lib/bonuses";
import { TRADE_SECTORS, getSector } from "@/lib/sectors";
import { money, statusColor } from "@/lib/format";
import { daysRemaining, progressPct } from "@/lib/profit";
import { PlanActivateForm } from "@/components/app/PlanActivateForm";
import { StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Auto Trading Plans" };
export const dynamic = "force-dynamic";

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string; plan?: string }>;
}) {
  const user = await requireUser();
  const controls = await getControls();
  const { feature, plan: focusPlan } = await searchParams;
  const activeFeature = feature && getSector(feature) ? feature : "all";

  const [plans, levelInfo, actsRes, histRes, sectorRows] = await Promise.all([
    getPlans(activeFeature === "all" ? undefined : activeFeature),
    getUserReferralLevel(user.id),
    sql<{
      id: number; capital: number; profit: number; expires_at: string; created_at: string;
      status: string; plan_name: string; feature_slug: string; payout_frequency: string;
    }>(
      `SELECT a.id, a.capital::float8 AS capital, a.profit::float8 AS profit, a.expires_at, a.created_at,
              a.status, a.payout_frequency, p.name AS plan_name, p.feature_slug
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
    getSectorSettings(),
  ]);

  const levelName = levelInfo.current?.name;
  const level = levelInfo.current?.level ?? 0;
  const activations = actsRes.rows;
  const levelBySlug = new Map(sectorRows.map((r) => [r.slug, r.min_level]));
  const sectorMin = activeFeature === "all" ? 0 : levelBySlug.get(activeFeature) ?? getSector(activeFeature)?.minLevel ?? 0;

  return (
    <div className="space-y-8">
      {!controls.plans_enabled && <PausedNotice feature="Plan activations" />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Available balance" value={money(user.balance)} icon={Wallet} accent="text-brand-bright" ring="border-brand/25 bg-brand/10" sub="Ready to allocate" />
        <StatTile label="Loyalty level" value={`L${level}${levelName ? ` · ${levelName}` : ""}`} icon={Sparkles} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" sub="Earned via plans, tasks & referrals" />
        <StatTile label="Active plans" value={String(activations.filter((a) => a.status === "active").length)} icon={Layers} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub={`${activations.length} total`} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <a
          href="/app/plans"
          className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${activeFeature === "all" ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}
        >
          All sectors
        </a>
        {TRADE_SECTORS.map((s) => {
          const min = levelBySlug.get(s.slug) ?? s.minLevel;
          return (
            <a
              key={s.slug}
              href={`/app/plans?feature=${s.slug}`}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${activeFeature === s.slug ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"}`}
            >
              {s.name}
              {min > 0 && <Lock className="h-3 w-3 text-neon-amber" />}
            </a>
          );
        })}
      </div>

      {activeFeature !== "all" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-white">{featureName(activeFeature)}</p>
            <p className="mt-0.5 text-xs text-slate-500">{getSector(activeFeature)?.short}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {sectorMin > 0 && (
              <span className={`badge ${level >= sectorMin ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-neon-amber/30 bg-neon-amber/10 text-neon-amber"}`}>
                <Lock className="mr-1 inline h-3 w-3" /> Requires loyalty level {sectorMin}{level >= sectorMin ? " · unlocked" : ` · you are L${level}`}
              </span>
            )}
            <Link href={`/sectors/${activeFeature}`} className="text-xs font-semibold text-brand-bright hover:underline">
              Sector details →
            </Link>
          </div>
        </div>
      )}

      {plans.length === 0 ? (
        <div className="neon-card py-12 text-center">
          <Layers className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">No plans configured for this sector yet.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p: Plan) => {
            const sector = getSector(p.feature_slug);
            const SectorIcon = sector?.icon ?? Layers;
            const minLevel = levelBySlug.get(p.feature_slug) ?? sector?.minLevel ?? 0;
            const locked = minLevel > 0 && level < minLevel;
            const recommended = /recommended/i.test(p.tagline);
            const focused = focusPlan && Number(focusPlan) === p.id;
            return (
              <div
                key={p.id}
                id={`plan-${p.id}`}
                className={`neon-card flex scroll-mt-24 flex-col ${focused ? "border-brand/60 shadow-[0_0_50px_-18px_rgba(59,140,255,0.7)]" : recommended ? "border-vx-primary/40" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/40">
                      {p.icon ? (
                        <img src={p.icon} alt="" className="h-9 w-9 object-contain" />
                      ) : (
                        <SectorIcon className="h-5 w-5" style={{ color: sector?.accent ?? "#8ab4ff" }} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">{p.name}</h2>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{featureName(p.feature_slug)}</p>
                    </div>
                  </div>
                  {recommended ? (
                    <span className="badge shrink-0 border-brand/40 bg-brand/15 text-brand-bright">
                      <Sparkles className="mr-1 inline h-3 w-3" /> Recommended
                    </span>
                  ) : p.unlock_level > 0 ? (
                    <span className="badge shrink-0 border-neon-violet/30 bg-neon-violet/10 text-neon-violet">
                      <Gift className="mr-1 inline h-3 w-3" /> Unlocks L{p.unlock_level}
                    </span>
                  ) : (
                    <span className="badge shrink-0 border-white/10 bg-white/5 text-slate-300">Open</span>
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
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-neon-lime" /> {payoutFrequencyLabel(p.payout_frequency)} · full capital at cycle end</li>
                  {p.unlock_level > 0 ? (
                    <li className="flex items-center gap-2"><Gift className="h-3.5 w-3.5 text-neon-violet" /> Activating unlocks loyalty level {p.unlock_level} + bonus</li>
                  ) : (
                    <li className="flex items-center gap-2"><Gift className="h-3.5 w-3.5 text-neon-violet" /> Eligible for activation bonuses</li>
                  )}
                </ul>
                <div className="mt-auto">
                  {locked ? (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="flex items-start gap-2 rounded-xl border border-neon-amber/25 bg-neon-amber/[0.06] px-3.5 py-3 text-[11px] leading-relaxed text-neon-amber">
                        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        This sector requires loyalty level {minLevel}. You are currently level {level} — complete missions and refer friends to unlock it.
                      </p>
                      <Link href="/app/referrals" className="btn-ghost mt-3 flex w-full items-center justify-center px-4 py-2.5 text-xs">
                        Level up <Sparkles className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <PlanActivateForm plan={p} balance={user.balance} />
                  )}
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
                        <p className="font-mono text-[10px] text-slate-500">{featureName(a.feature_slug)} · {payoutFrequencyLabel(a.payout_frequency)}</p>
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
        Some sectors require a minimum loyalty level.{" "}
        <Link href="/app/referrals" className="text-brand-bright hover:underline">Complete loyalty missions</Link> to unlock levels and bonus rewards.
      </p>
    </div>
  );
}
