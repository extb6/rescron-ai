import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  FileSearch,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/format";
import { kycBlockMessage } from "@/lib/kyc";
import {
  RECOVERY_STATUS_LABEL,
  buildRecoveryProgress,
  getRecoveryRequests,
  getRecoverySettings,
  type RecoveryRequest,
} from "@/lib/recovery";
import { RecoveryFeeForm, RecoveryRequestForm } from "@/components/app/RecoveryForms";
import { PageHeader } from "@/components/ui/DashboardUI";

export const metadata = { title: "Fund Recovery" };
export const dynamic = "force-dynamic";

const ACTIVE_STATUSES = ["pending_review", "awaiting_fee", "fee_paid", "processing"];

function statusBadge(status: string) {
  if (status === "completed") return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
  if (status === "declined") return "border-neon-red/30 bg-neon-red/10 text-neon-red";
  if (status === "awaiting_fee" || status === "fee_paid") return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
  return "border-brand/30 bg-brand/10 text-brand-bright";
}

function stageIcon(state: string) {
  if (state === "done") return <CheckCircle2 className="h-4 w-4 text-neon-lime" />;
  if (state === "current") return <Loader2 className="h-4 w-4 animate-spin text-brand-bright" />;
  if (state === "failed") return <XCircle className="h-4 w-4 text-neon-red" />;
  return <Circle className="h-4 w-4 text-slate-600" />;
}

function RequestProgress({
  req,
  wallet,
  network,
  showFeeForm,
}: {
  req: RecoveryRequest;
  wallet: string;
  network: string;
  showFeeForm: boolean;
}) {
  const progress = buildRecoveryProgress(req);
  return (
    <div className="neon-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-white">Recovery request #{req.id}</h2>
            <span className={`badge ${statusBadge(req.status)}`}>{RECOVERY_STATUS_LABEL[req.status] ?? req.status}</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {req.source === "internal" ? "VornexChain platform" : req.project_name || "External project"} ·{" "}
            {money(req.amount)} lost · submitted {new Date(req.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl font-bold text-white">{progress.percent}%</p>
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Complete</p>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all ${
            req.status === "declined" ? "bg-neon-red/70" : "bg-gradient-to-r from-brand to-neon-violet"
          }`}
          style={{ width: `${progress.percent}%` }}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="font-semibold text-slate-300">{progress.label}</span>
        {progress.dueAt && req.status === "processing" ? (
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="h-3 w-3" />
            Target completion {new Date(progress.dueAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            {progress.daysLeft > 0 ? ` · ${progress.daysLeft} working day${progress.daysLeft === 1 ? "" : "s"} left` : " · due today"}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3 w-3" /> {progress.daysTotal} working days for {req.source === "internal" ? "internal" : "external"} cases
          </span>
        )}
      </div>

      {req.admin_note && (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-slate-300">
          <span className="font-semibold text-white">Note from the recovery desk: </span>
          {req.admin_note}
        </p>
      )}

      <ol className="mt-6 space-y-4">
        {progress.stages.map((stage, i) => (
          <li key={`${stage.title}-${i}`} className="flex gap-3">
            <span className="mt-0.5 shrink-0">{stageIcon(stage.state)}</span>
            <div className="min-w-0 flex-1 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`text-sm font-semibold ${stage.state === "upcoming" ? "text-slate-500" : "text-white"}`}>{stage.title}</p>
                {stage.at && (
                  <span className="font-mono text-[10px] text-slate-500">
                    {new Date(stage.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                )}
              </div>
              <p className={`mt-1 text-xs leading-relaxed ${stage.state === "upcoming" ? "text-slate-600" : "text-slate-400"}`}>{stage.description}</p>
            </div>
          </li>
        ))}
      </ol>

      {showFeeForm && req.status === "awaiting_fee" && (
        <div className="mt-6">
          <RecoveryFeeForm id={req.id} feeAmount={req.fee_amount} wallet={wallet} network={network} />
        </div>
      )}
      {req.status === "fee_paid" && (
        <p className="mt-6 rounded-xl border border-brand/25 bg-brand/[0.07] px-4 py-3 text-xs text-brand-bright">
          Payment reference <span className="font-mono">{req.payment_ref}</span> received. Our team is confirming it and will start cloud data mining shortly.
        </p>
      )}
      {req.status === "processing" && (
        <p className="mt-6 rounded-xl border border-neon-cyan/25 bg-neon-cyan/[0.07] px-4 py-3 text-xs leading-relaxed text-neon-cyan">
          Cloud data mining is running across ledger clusters. You&apos;ll receive an email and in-app notification the moment recovered assets are settled.
        </p>
      )}
    </div>
  );
}

export default async function RecoveryPage() {
  const user = await requireUser();
  const [settings, requests, kycMsg] = await Promise.all([
    getRecoverySettings(),
    getRecoveryRequests(user.id),
    kycBlockMessage(user, "recovery"),
  ]);
  const active = requests.find((r) => ACTIVE_STATUSES.includes(r.status));
  const past = requests.filter((r) => !ACTIVE_STATUSES.includes(r.status));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Asset protection"
        title="Fund Recovery"
        description="Report lost funds from an external scheme or an internal issue. Our recovery desk reviews every case and traces assets through cloud data mining."
      />

      {!settings.enabled ? (
        <div className="neon-card py-12 text-center">
          <RotateCcw className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-300">Fund recovery requests are temporarily unavailable.</p>
          <p className="mt-1 text-xs text-slate-500">Please check back later or contact support via live chat.</p>
        </div>
      ) : (
        <>
          {kycMsg && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.07] px-4 py-3 text-xs text-neon-amber">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> {kycMsg}</span>
              <Link href="/app/settings?tab=kyc" className="font-semibold underline underline-offset-2">Verify identity</Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="neon-card p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-bright"><FileSearch className="h-4 w-4" /></span>
              <p className="mt-3 text-sm font-semibold text-white">1 · Submit your case</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">Share the amount, date, project and any transaction evidence.</p>
            </div>
            <div className="neon-card p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-neon-amber/25 bg-neon-amber/10 text-neon-amber"><RotateCcw className="h-4 w-4" /></span>
              <p className="mt-3 text-sm font-semibold text-white">2 · Review &amp; data-mining fee</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                If approved, pay the {settings.feeType === "percentage" ? `${settings.feePct}%` : money(settings.feeAmount)} fee and submit the payment reference.
              </p>
            </div>
            <div className="neon-card p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-neon-cyan/25 bg-neon-cyan/10 text-neon-cyan"><Clock className="h-4 w-4" /></span>
              <p className="mt-3 text-sm font-semibold text-white">3 · Cloud data mining</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Tracing completes within {settings.internalDays} working days for internal cases and {settings.externalDays} for external cases.
              </p>
            </div>
          </div>

          {active ? (
            <>
              <RequestProgress req={active} wallet={settings.wallet} network={settings.network} showFeeForm />
              {settings.terms && (
                <p className="text-[11px] leading-relaxed text-slate-500">{settings.terms}</p>
              )}
            </>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <section className="neon-card">
                <h2 className="text-sm font-semibold text-white">Submit a fund recovery request</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Provide as much detail as possible. All information is encrypted and reviewed only by the recovery desk.
                </p>
                <div className="mt-5">
                  <RecoveryRequestForm
                    intro={settings.intro || undefined}
                    feeNote={`A data-mining fee of ${settings.feeType === "percentage" ? `${settings.feePct}% of the lost amount` : money(settings.feeAmount)} applies once your case is approved. Internal cases are handled within ${settings.internalDays} working days; external cases within ${settings.externalDays} working days.`}
                  />
                </div>
              </section>
              <aside className="space-y-4">
                <div className="neon-card">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <AlertTriangle className="h-4 w-4 text-neon-amber" /> Before you apply
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-400">
                    <li>• Only submit genuine losses — false claims delay every case in the queue.</li>
                    <li>• Have your transaction hashes, wallet addresses or receipts ready.</li>
                    <li>• One active request at a time. You can re-apply after a case is closed.</li>
                    <li>• The fee is only requested after a reviewer approves your case.</li>
                  </ul>
                </div>
                {settings.terms && (
                  <div className="neon-card">
                    <h3 className="text-sm font-semibold text-white">Recovery terms</h3>
                    <p className="mt-2 whitespace-pre-line text-[11px] leading-relaxed text-slate-400">{settings.terms}</p>
                  </div>
                )}
              </aside>
            </div>
          )}

          {past.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-white">Previous requests</h2>
              {past.map((req) => (
                <RequestProgress key={req.id} req={req} wallet={settings.wallet} network={settings.network} showFeeForm={false} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
