import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Crown,
  Gift,
  Lock,
  Share2,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/format";
import { kycStatusLabel } from "@/lib/kyc";
import {
  ambassadorTaskProgress,
  getAmbassadorRequest,
  getAmbassadorSettings,
  getAmbassadorStats,
  getAmbassadorTasks,
} from "@/lib/ambassador";
import { AmbassadorApplyForm, AmbassadorFeeForm } from "@/components/app/AmbassadorForms";
import { CopyButton } from "@/components/app/CopyButton";

export const metadata = { title: "Ambassador Programme" };
export const dynamic = "force-dynamic";

export default async function AmbassadorPage() {
  const user = await requireUser();
  const [settings, request, tasks, stats] = await Promise.all([
    getAmbassadorSettings(),
    getAmbassadorRequest(user.id),
    getAmbassadorTasks(),
    getAmbassadorStats(user.id),
  ]);
  const isAmbassador = user.ambassador_status === "ambassador";
  const kycVerified = user.kyc_status === "verified";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-500/[0.16] via-ink-900 to-[#1a1408] p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-amber-400/20 blur-[90px]" />
          <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-yellow-300/10 blur-[80px]" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-300/40 bg-gradient-to-br from-amber-300/30 to-amber-600/20 text-amber-200 shadow-[0_0_36px_-8px_rgba(251,191,36,0.6)]">
              <Crown className="h-7 w-7" />
            </span>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-300/90">VornexChain Ambassador</p>
              <h1 className="mt-1.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
                {isAmbassador ? "You are an official Ambassador" : "Represent the future of finance"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                {isAmbassador
                  ? `Welcome aboard${user.ambassador_since ? ` since ${new Date(user.ambassador_since).toLocaleDateString("en-US", { month: "long", year: "numeric" })}` : ""}. Your boosted commission, privileges and ambassador tasks are live.`
                  : "Join our ambassador circle, earn a boosted referral commission and unlock exclusive privileges while helping grow the community."}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {isAmbassador ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-300/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-200">
                <BadgeCheck className="h-4 w-4" /> Ambassador
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300">
                <Star className="h-3.5 w-3.5 text-amber-300" /> {settings.commissionPct}% ambassador commission
              </span>
            )}
          </div>
        </div>
      </section>

      {!settings.enabled && !isAmbassador ? (
        <div className="neon-card py-12 text-center">
          <Crown className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-300">The Ambassador programme is temporarily closed.</p>
          <p className="mt-1 text-xs text-slate-500">Please check back soon.</p>
        </div>
      ) : isAmbassador ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Referred members", value: String(stats.referrals), icon: Users, accent: "text-amber-200", ring: "border-amber-300/30 bg-amber-300/10" },
              { label: "Active plans", value: String(stats.active_plans), icon: TrendingUp, accent: "text-neon-lime", ring: "border-neon-lime/25 bg-neon-lime/10" },
              { label: "SpotGride bots", value: String(stats.bots), icon: Sparkles, accent: "text-neon-cyan", ring: "border-neon-cyan/25 bg-neon-cyan/10" },
              { label: "Ambassador commission", value: `${settings.commissionPct}%`, icon: Gift, accent: "text-neon-violet", ring: "border-neon-violet/25 bg-neon-violet/10" },
            ].map((s) => (
              <div key={s.label} className="neon-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{s.label}</p>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${s.ring} ${s.accent}`}>
                    <s.icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <section className="neon-card">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-amber-300" /> Ambassador privileges
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {settings.privileges.map((p) => (
                  <div key={p.title} className="rounded-xl border border-amber-300/15 bg-amber-300/[0.03] p-4">
                    <p className="text-sm font-semibold text-amber-100">{p.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="space-y-6">
              <section className="neon-card border-amber-300/25">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Share2 className="h-4 w-4 text-amber-300" /> Your referral code
                </h2>
                <p className="mt-1 text-xs text-slate-500">Share your code and earn {settings.commissionPct}% commission on referred investments.</p>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-300/25 bg-black/30 px-4 py-3">
                  <span className="font-mono text-lg font-bold tracking-wider text-amber-200">{user.referral_code}</span>
                  <CopyButton value={user.referral_code} label="Copy code" />
                </div>
                <Link href="/app/referrals" className="btn-ghost mt-3 inline-flex w-full justify-center px-4 py-2.5 text-xs">
                  Open referral dashboard
                </Link>
              </section>

              {settings.privileges.length === 0 && <p className="text-xs text-slate-500">Privileges will appear here.</p>}
            </div>
          </div>

          <section className="neon-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Star className="h-4 w-4 text-amber-300" /> Ambassador tasks
                </h2>
                <p className="mt-1 text-xs text-slate-500">Grow the community to complete tasks and unlock rewards.</p>
              </div>
              <span className="badge border-amber-300/30 bg-amber-300/10 text-amber-200">{tasks.length} tasks</span>
            </div>
            {tasks.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">New ambassador tasks are being prepared.</p>
            ) : (
              <div className="mt-5 space-y-3">
                {tasks.map((task) => {
                  const current = ambassadorTaskProgress(task.metric, stats);
                  const pct = Math.max(0, Math.min(100, Math.round((current / Math.max(1, task.target_value)) * 100)));
                  return (
                    <div key={task.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">{task.title}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{task.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-xs font-semibold text-amber-200">{task.reward || "Reward"}</p>
                          <p className="font-mono text-[10px] text-slate-500">{current} / {task.target_value} {task.metric}</p>
                        </div>
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-500" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1.5 text-right text-[10px] text-slate-500">{pct}% complete</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Privileges preview */}
          <section className="neon-card">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-amber-300" /> Ambassador privileges
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {settings.privileges.map((p) => (
                <div key={p.title} className="rounded-xl border border-amber-300/15 bg-amber-300/[0.03] p-4">
                  <p className="text-sm font-semibold text-amber-100">{p.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.description}</p>
                </div>
              ))}
            </div>
          </section>

          {!kycVerified ? (
            <section className="neon-card border-amber-300/25 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
                <Lock className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-white">KYC verification required</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
                Only KYC-verified members can apply to become a VornexChain Ambassador. Your current verification status is{" "}
                <span className="font-semibold text-slate-200">{kycStatusLabel(user.kyc_status)}</span>.
              </p>
              <Link href="/app/settings?tab=kyc" className="btn-primary mt-5 inline-flex px-5 py-2.5 text-sm">
                <BadgeCheck className="h-4 w-4" /> {user.kyc_status === "pending" ? "View KYC status" : "Complete KYC verification"}
              </Link>
            </section>
          ) : request && request.status === "pending_fee" ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <section className="neon-card">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-amber-300" /> Application #{request.id} — awaiting fee
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Your application has been started. Pay the one-time submission fee of{" "}
                  <span className="font-mono font-semibold text-amber-200">${request.fee_amount.toFixed(2)}</span> to complete
                  it. Once your payment reference is confirmed, our team reviews your application.
                </p>
                {request.note && (
                  <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">Your note: </span>{request.note}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/app/referrals" className="btn-ghost px-4 py-2.5 text-xs"><Users className="h-3.5 w-3.5" /> Referral dashboard</Link>
                  <Link href="/app/help" className="btn-ghost px-4 py-2.5 text-xs">Need help?</Link>
                </div>
              </section>
              <AmbassadorFeeForm id={request.id} feeAmount={request.fee_amount} wallet={settings.wallet} network={settings.network} />
            </div>
          ) : request && request.status === "pending_review" ? (
            <section className="neon-card border-amber-300/25">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
                <Clock className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-white">Application under review</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
                We received your submission fee reference{" "}
                {request.payment_ref ? <span className="font-mono text-slate-200">({request.payment_ref})</span> : null} for
                application #{request.id}. Our team is reviewing your profile — you&apos;ll be notified by email and in-app once a decision is made.
              </p>
            </section>
          ) : request && request.status === "declined" ? (
            <section className="neon-card border-neon-red/25">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-neon-red/30 bg-neon-red/10 text-neon-red">
                  <XCircle className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">Previous application was not approved</h2>
                  {request.admin_note && <p className="mt-1 text-xs leading-relaxed text-slate-400">Reviewer note: {request.admin_note}</p>}
                  <p className="mt-2 text-xs text-slate-500">You are welcome to apply again with an updated note.</p>
                </div>
              </div>
              <div className="mt-5 max-w-xl">
                <AmbassadorApplyForm fee={settings.fee} minLevel={settings.minLevel} requirements={settings.requirements || undefined} />
              </div>
            </section>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <section className="neon-card">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Crown className="h-4 w-4 text-amber-300" /> Apply to become an Ambassador
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your KYC is verified — you&apos;re eligible to apply. Approved ambassadors are upgraded automatically and receive all privileges.
                </p>
                <div className="mt-5">
                  <AmbassadorApplyForm fee={settings.fee} minLevel={settings.minLevel} requirements={settings.requirements || undefined} />
                </div>
              </section>
              <aside className="space-y-4">
                <div className="neon-card border-amber-300/20">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <CheckCircle2 className="h-4 w-4 text-amber-300" /> Programme highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-400">
                    <li>• {settings.commissionPct}% commission on referred investments</li>
                    <li>• One-time submission fee of ${settings.fee.toFixed(2)}</li>
                    <li>• Account upgraded to Ambassador on approval</li>
                    <li>• Ambassador badge, tasks and exclusive privileges</li>
                    {settings.minLevel > 0 && <li>• Recommended loyalty level {settings.minLevel}+</li>}
                  </ul>
                </div>
                {settings.terms && (
                  <div className="neon-card">
                    <h3 className="text-sm font-semibold text-white">Programme terms</h3>
                    <p className="mt-2 whitespace-pre-line text-[11px] leading-relaxed text-slate-400">{settings.terms}</p>
                  </div>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
}
