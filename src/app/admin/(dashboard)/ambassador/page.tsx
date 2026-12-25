import { Crown, Handshake, ListChecks, Plus, Sparkles, Trash2, Users } from "lucide-react";
import { sql } from "@/lib/db";
import { money } from "@/lib/format";
import {
  getAllAmbassadorRequests,
  getAmbassadorSettings,
  getAmbassadorTasks,
  type AmbassadorRequest,
} from "@/lib/ambassador";
import {
  deleteAmbassadorTaskAction,
  saveAmbassadorTaskAction,
  setAmbassadorStatusAction,
} from "@/app/actions/ambassador";
import { saveAmbassadorSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { AmbassadorReviewForm } from "@/components/admin/AmbassadorReviewForm";

export const metadata = { title: "Admin · Ambassador Programme" };
export const dynamic = "force-dynamic";

const METRICS = [
  { value: "referrals", label: "Referred members" },
  { value: "deposits", label: "Deposits (USD)" },
  { value: "plans", label: "Active plans" },
  { value: "bots", label: "SpotGride Bots" },
  { value: "shares", label: "Shares / posts" },
  { value: "events", label: "Events hosted" },
];

function requestBadge(status: string) {
  if (status === "approved") return "border-neon-lime/30 bg-neon-lime/10 text-neon-lime";
  if (status === "declined") return "border-neon-red/30 bg-neon-red/10 text-neon-red";
  if (status === "pending_fee") return "border-neon-amber/30 bg-neon-amber/10 text-neon-amber";
  return "border-brand/30 bg-brand/10 text-brand-bright";
}

export default async function AdminAmbassadorPage() {
  const [settings, tasks, requests, ambassadorsRes] = await Promise.all([
    getAmbassadorSettings(),
    getAmbassadorTasks(),
    getAllAmbassadorRequests(),
    sql<{ id: number; name: string; username: string; email: string; ambassador_since: string | null }>(
      "SELECT id, name, username, email, ambassador_since FROM users WHERE ambassador_status = 'ambassador' ORDER BY ambassador_since DESC NULLS LAST LIMIT 50",
    ),
  ]);
  const pending = requests.filter((r) => r.status === "pending_review");
  const inProgress = requests.filter((r) => r.status === "pending_fee");
  const closed = requests.filter((r) => !["pending_review", "pending_fee"].includes(r.status));
  const privileges = settings.privileges;
  const privCount = Math.min(12, Math.max(6, privileges.length + 1));

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-amber-300/20 p-5 sm:p-6">
        <p className="eyebrow">Ambassador programme</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Ambassadors &amp; applications</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Configure the submission fee, commission and privileges. Approve applications (which upgrades the account to
          Ambassador automatically), manage tasks and make or downgrade ambassadors directly.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Active ambassadors", value: ambassadorsRes.rows.length, icon: Crown, accent: "text-amber-200" },
          { label: "Applications to review", value: pending.length, icon: Sparkles, accent: "text-brand-bright" },
          { label: "Awaiting fee", value: inProgress.length, icon: Handshake, accent: "text-neon-amber" },
          { label: "Commission", value: `${settings.commissionPct}%`, icon: Users, accent: "text-neon-lime" },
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
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">Programme settings</h2>
        <div className="mt-4">
          <AdminForm action={saveAmbassadorSettingsAction} className="space-y-4">
            <CheckRow name="ambassador_enabled" label="Programme open" hint="When off, users cannot start new applications (existing ambassadors keep their status)." checked={settings.enabled} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="label">Submission fee (USD)</span>
                <input name="ambassador_fee" type="number" min="0" step="0.01" defaultValue={String(settings.fee)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Commission (%)</span>
                <input name="ambassador_commission_pct" type="number" min="0" max="100" step="0.1" defaultValue={String(settings.commissionPct)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Recommended loyalty level</span>
                <input name="ambassador_min_level" type="number" min="0" step="1" defaultValue={String(settings.minLevel)} className="input font-mono" />
              </label>
              <label className="block">
                <span className="label">Payment network</span>
                <input name="ambassador_network" defaultValue={settings.network} className="input" placeholder="USDT TRC20" />
              </label>
            </div>
            <label className="block">
              <span className="label">Payment wallet address</span>
              <input name="ambassador_wallet" defaultValue={settings.wallet} className="input font-mono" placeholder="T… / 0x…" />
            </label>
            <label className="block">
              <span className="label">Requirements shown on the application</span>
              <textarea name="ambassador_requirements" rows={2} defaultValue={settings.requirements} className="input py-3 leading-relaxed" placeholder="Active social presence, verified KYC, etc." />
            </label>
            <label className="block">
              <span className="label">Programme terms</span>
              <textarea name="ambassador_terms" rows={3} defaultValue={settings.terms} className="input py-3 leading-relaxed" />
            </label>
            <div>
              <p className="label">Privileges</p>
              <div className="space-y-2">
                {Array.from({ length: privCount }).map((_, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-[220px_1fr]">
                    <input name={`priv_title_${i}`} defaultValue={privileges[i]?.title ?? ""} className="input py-2 text-xs" placeholder={`Privilege ${i + 1} title`} />
                    <input name={`priv_description_${i}`} defaultValue={privileges[i]?.description ?? ""} className="input py-2 text-xs" placeholder="Description" />
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Clear a row to remove it. Rows are saved in order.</p>
            </div>
          </AdminForm>
        </div>
      </section>

      {/* Applications */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-white">Applications pending review ({pending.length})</h2>
        {pending.length === 0 ? (
          <div className="neon-card py-8 text-center text-sm text-slate-500">No applications waiting for review.</div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {pending.map((r) => (
              <RequestCard key={r.id} r={r} reviewable />
            ))}
          </div>
        )}
        {inProgress.length > 0 && (
          <>
            <h2 className="pt-2 text-sm font-semibold text-white">Awaiting submission fee ({inProgress.length})</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {inProgress.map((r) => (
                <RequestCard key={r.id} r={r} />
              ))}
            </div>
          </>
        )}
        {closed.length > 0 && (
          <>
            <h2 className="pt-2 text-sm font-semibold text-white">Application history ({closed.length})</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {closed.map((r) => (
                <RequestCard key={r.id} r={r} compact />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Tasks */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <ListChecks className="h-4 w-4 text-amber-200" /> Ambassador tasks
          </h2>
          <span className="text-[11px] text-slate-500">{tasks.length} active task{tasks.length === 1 ? "" : "s"}</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="neon-card">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><Plus className="h-4 w-4 text-neon-lime" /> Add a task</h3>
            <div className="mt-4">
              <TaskForm />
            </div>
          </section>
          <div className="space-y-3">
            {tasks.length === 0 ? (
              <div className="neon-card py-8 text-center text-sm text-slate-500">No tasks configured.</div>
            ) : (
              tasks.map((t) => (
                <details key={t.id} className="neon-card group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{t.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{t.metric} · target {t.target_value} · reward {t.reward || "—"}</p>
                    </div>
                    <span className="text-xs text-slate-400 transition group-open:rotate-45">+</span>
                  </summary>
                  <div className="mt-3 border-t border-white/[0.06] pt-3">
                    <TaskForm task={t} />
                    <form action={deleteAmbassadorTaskAction} className="mt-2">
                      <input type="hidden" name="id" value={t.id} />
                      <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-1.5 text-[11px] font-semibold text-neon-red hover:bg-neon-red/20">
                        <Trash2 className="h-3 w-3" /> Delete task
                      </button>
                    </form>
                  </div>
                </details>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Current ambassadors */}
      <section className="neon-card">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Crown className="h-4 w-4 text-amber-200" /> Current ambassadors ({ambassadorsRes.rows.length})
        </h2>
        {ambassadorsRes.rows.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No ambassadors yet. Approve an application or make a user an ambassador from User Management.</p>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ambassadorsRes.rows.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-amber-100">{u.name}</p>
                  <p className="truncate text-[10px] text-slate-500">@{u.username} · since {u.ambassador_since ? new Date(u.ambassador_since).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}</p>
                </div>
                <form action={setAmbassadorStatusAction}>
                  <input type="hidden" name="user_id" value={u.id} />
                  <input type="hidden" name="action" value="downgrade" />
                  <button type="submit" className="shrink-0 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2.5 py-1.5 text-[10px] font-semibold text-neon-red hover:bg-neon-red/20">
                    Downgrade
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function RequestCard({ r, reviewable = false, compact = false }: { r: AmbassadorRequest; reviewable?: boolean; compact?: boolean }) {
  return (
    <article className="neon-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white">#{r.id} · {r.user_name}</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {r.user_email} · KYC {r.kyc_status || "unknown"} · {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">fee {money(r.fee_amount)}</span>
          <span className={`badge ${requestBadge(r.status)}`}>{r.status.replace(/_/g, " ")}</span>
        </div>
      </div>
      {r.note && <p className="mt-2 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">{r.note}</p>}
      {r.payment_ref && <p className="mt-1.5 font-mono text-[11px] text-slate-400">Payment ref: {r.payment_ref}</p>}
      {r.admin_note && <p className="mt-1.5 text-[11px] text-slate-400">Reviewer note: {r.admin_note}</p>}
      {reviewable && <AmbassadorReviewForm id={r.id} />}
      {!compact && !reviewable && r.status === "pending_fee" && (
        <p className="mt-2 text-[11px] text-neon-amber">Waiting for the user to pay the submission fee and submit a payment reference.</p>
      )}
    </article>
  );
}

function TaskForm({ task }: { task?: { id: number; title: string; description: string; metric: string; target_value: number; reward: string; sort: number } }) {
  return (
    <AdminForm action={saveAmbassadorTaskAction} compact className="space-y-3">
      {task && <input type="hidden" name="id" value={task.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Title</span>
          <input name="title" required defaultValue={task?.title ?? ""} className="input py-2 text-xs" placeholder="Refer 5 new members" />
        </label>
        <label className="block">
          <span className="label">Reward label</span>
          <input name="reward" defaultValue={task?.reward ?? ""} className="input py-2 text-xs" placeholder="$50 bonus" />
        </label>
      </div>
      <label className="block">
        <span className="label">Description</span>
        <input name="description" defaultValue={task?.description ?? ""} className="input py-2 text-xs" placeholder="What the ambassador needs to do" />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="label">Metric</span>
          <select name="metric" defaultValue={task?.metric ?? "referrals"} className="input py-2 text-xs">
            {METRICS.map((m) => (
              <option key={m.value} value={m.value} className="bg-ink-900">{m.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Target</span>
          <input name="target_value" type="number" min="1" step="1" defaultValue={String(task?.target_value ?? 5)} className="input py-2 text-xs font-mono" />
        </label>
        <label className="block">
          <span className="label">Sort order</span>
          <input name="sort" type="number" step="1" defaultValue={String(task?.sort ?? 0)} className="input py-2 text-xs font-mono" />
        </label>
      </div>
      <CheckRow name="status" label="Task active" checked={task ? true : true} />
    </AdminForm>
  );
}
