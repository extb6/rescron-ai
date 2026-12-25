import {
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSearch,
  RotateCcw,
  Wallet,
  XCircle,
} from "lucide-react";
import { getRecoverySettings, getRecoveryRequests, RECOVERY_STATUS_LABEL } from "@/lib/recovery";
import {
  approveRecoveryAction,
  completeRecoveryAction,
  confirmRecoveryFeeAction,
  declineRecoveryAction,
} from "@/app/actions/recovery";
import { saveRecoverySettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { money } from "@/lib/format";

export const metadata = { title: "Admin · Fund Recovery" };
export const dynamic = "force-dynamic";

function badge(status: string) {
  if (status === "completed") return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
  if (status === "declined") return "border-neon-red/30 bg-neon-red/10 text-neon-red";
  if (status === "awaiting_fee" || status === "fee_paid") return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
  return "border-brand/30 bg-brand/10 text-brand-bright";
}

const ACTIVE = ["pending_review", "awaiting_fee", "fee_paid", "processing"];

export default async function AdminRecoveryPage() {
  const [settings, requests] = await Promise.all([getRecoverySettings(), getRecoveryRequests()]);
  const active = requests.filter((r) => ACTIVE.includes(r.status));
  const closed = requests.filter((r) => !ACTIVE.includes(r.status));

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Recovery desk</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Fund recovery</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Configure the data-mining fee, payment wallet and working-day targets, then review requests, confirm fee
          payments and complete recoveries. Every status change notifies the user in-app and by email.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active cases", value: active.length, icon: FileSearch, accent: "text-brand-bright" },
          { label: "Awaiting fee confirmation", value: requests.filter((r) => r.status === "fee_paid").length, icon: Wallet, accent: "text-neon-amber" },
          { label: "Completed", value: requests.filter((r) => r.status === "completed").length, icon: CheckCircle2, accent: "text-neon-lime" },
        ].map((s) => (
          <div key={s.label} className="neon-card p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="neon-card max-w-4xl p-5 sm:p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Recovery settings</h2>
        <div className="mt-4">
          <AdminForm action={saveRecoverySettingsAction} className="space-y-4">
            <CheckRow name="recovery_enabled" label="Accept fund recovery requests" hint="When off, the user page shows a temporarily unavailable notice." checked={settings.enabled} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="label">Fee type</span>
                <select name="recovery_fee_type" defaultValue={settings.feeType} className="input">
                  <option value="fixed" className="bg-ink-900">Fixed amount</option>
                  <option value="percentage" className="bg-ink-900">Percentage of lost amount</option>
                </select>
              </label>
              <label className="block">
                <span className="label">Fixed fee (USD)</span>
                <input name="recovery_fee_amount" type="number" min="0" step="0.01" defaultValue={String(settings.feeAmount)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Percentage fee (%)</span>
                <input name="recovery_fee_pct" type="number" min="0" max="100" step="0.1" defaultValue={String(settings.feePct)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Internal case days</span>
                <input name="recovery_internal_days" type="number" min="1" step="1" defaultValue={String(settings.internalDays)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">External case days</span>
                <input name="recovery_external_days" type="number" min="1" step="1" defaultValue={String(settings.externalDays)} className="input font-mono" />
              </label>
              <label className="block sm:col-span-2 lg:col-span-3">
                <span className="label">Payment network label</span>
                <input name="recovery_wallet_network" defaultValue={settings.network} className="input" placeholder="USDT TRC20" />
              </label>
            </div>
            <label className="block">
              <span className="label">Payment wallet address</span>
              <input name="recovery_wallet" defaultValue={settings.wallet} className="input font-mono" placeholder="T… / 0x…" />
            </label>
            <label className="block">
              <span className="label">Intro shown on the request form</span>
              <textarea name="recovery_intro" rows={2} defaultValue={settings.intro} className="input py-3 leading-relaxed" placeholder="Explain how the recovery process works." />
            </label>
            <label className="block">
              <span className="label">Recovery terms</span>
              <textarea name="recovery_terms" rows={4} defaultValue={settings.terms} className="input py-3 leading-relaxed" placeholder="Terms and conditions shown to users." />
            </label>
          </AdminForm>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-white">Active requests ({active.length})</h2>
        {active.length === 0 ? (
          <div className="neon-card py-10 text-center">
            <RotateCcw className="mx-auto h-7 w-7 text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">No active fund recovery requests.</p>
          </div>
        ) : (
          active.map((r) => (
            <article key={r.id} className="neon-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-white">Request #{r.id} · {r.user_name}</h3>
                    <span className={`badge ${badge(r.status)}`}>{RECOVERY_STATUS_LABEL[r.status] ?? r.status}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{r.user_email} · submitted {new Date(r.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-white">{money(r.amount)}</p>
                  <p className="text-[10px] uppercase tracking-widest text-slate-500">Lost amount · fee {money(r.fee_amount)}</p>
                </div>
              </div>

              <div className="mt-3 grid gap-2 text-[11px] sm:grid-cols-3">
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <p className="text-slate-500">Source</p>
                  <p className="mt-0.5 font-medium text-slate-200">{r.source === "internal" ? "Internal (VornexChain)" : "External"}{r.project_name ? ` · ${r.project_name}` : ""}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <p className="text-slate-500">Loss date</p>
                  <p className="mt-0.5 font-medium text-slate-200">{r.loss_date || "—"}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <p className="text-slate-500">Payment reference</p>
                  <p className="mt-0.5 truncate font-mono text-slate-200">{r.payment_ref || "—"}</p>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-3 text-xs leading-relaxed text-slate-300">{r.description}</p>
              {r.evidence && (
                <a href={r.evidence} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-bright hover:underline">
                  <ExternalLink className="h-3 w-3" /> View evidence
                </a>
              )}
              {r.due_at && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <CalendarClock className="h-3 w-3" /> Target completion {new Date(r.due_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-white/[0.06] pt-4">
                {r.status === "pending_review" && (
                  <>
                    <form action={approveRecoveryAction} className="flex flex-1 flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <label className="min-w-[200px] flex-1">
                        <span className="label">Approval note (optional)</span>
                        <input name="note" className="input py-2 text-xs" placeholder="Approved — pay the data-mining fee to start." />
                      </label>
                      <button type="submit" className="btn-primary px-4 py-2 text-xs">Approve &amp; request fee</button>
                    </form>
                    <form action={declineRecoveryAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <label className="min-w-[180px]">
                        <span className="label">Decline reason</span>
                        <input name="note" required className="input py-2 text-xs" placeholder="Reason shown to the user" />
                      </label>
                      <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg border border-neon-red/40 bg-neon-red/15 px-4 py-2 text-xs font-semibold text-neon-red hover:bg-neon-red/25">
                        <XCircle className="h-3.5 w-3.5" /> Decline
                      </button>
                    </form>
                  </>
                )}
                {r.status === "fee_paid" && (
                  <>
                    <form action={confirmRecoveryFeeAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="btn-primary px-4 py-2 text-xs">Confirm fee &amp; start data mining</button>
                    </form>
                    <form action={declineRecoveryAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <input name="note" required className="input w-56 py-2 text-xs" placeholder="Decline reason" />
                      <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg border border-neon-red/40 bg-neon-red/15 px-4 py-2 text-xs font-semibold text-neon-red hover:bg-neon-red/25">
                        Decline
                      </button>
                    </form>
                  </>
                )}
                {r.status === "processing" && (
                  <form action={completeRecoveryAction} className="flex flex-1 flex-wrap items-end gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="min-w-[220px] flex-1">
                      <span className="label">Completion note (shown to the user)</span>
                      <input name="note" className="input py-2 text-xs" placeholder="Recovered funds have been credited to your balance." />
                    </label>
                    <button type="submit" className="btn-primary px-4 py-2 text-xs">Mark recovered</button>
                  </form>
                )}
                {r.status === "awaiting_fee" && (
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-neon-amber">
                    <Clock className="h-3.5 w-3.5" /> Waiting for the user to submit the fee payment reference.
                  </p>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      {closed.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-white">Closed requests ({closed.length})</h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {closed.map((r) => (
              <div key={r.id} className="neon-card">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">#{r.id} · {r.user_name}</p>
                    <p className="text-[11px] text-slate-500">{r.source === "internal" ? "Internal" : r.project_name || "External"} · {money(r.amount)} · {r.user_email}</p>
                  </div>
                  <span className={`badge ${badge(r.status)}`}>{RECOVERY_STATUS_LABEL[r.status] ?? r.status}</span>
                </div>
                {r.admin_note && <p className="mt-2 text-[11px] leading-relaxed text-slate-400">Note: {r.admin_note}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
