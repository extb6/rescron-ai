import Link from "next/link";
import { BadgeCheck, Clock, ExternalLink, FileText, ShieldCheck, XCircle } from "lucide-react";
import { sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { KYC_FEATURES } from "@/lib/kyc";
import { saveKycSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { KycReviewForm } from "@/components/admin/KycReviewForm";

export const metadata = { title: "Admin · KYC Verification" };
export const dynamic = "force-dynamic";

type SubmissionRow = {
  id: number;
  user_id: number;
  full_name: string;
  country: string;
  document_type: string;
  document_number: string;
  document_url: string;
  phone: string;
  status: string;
  reason: string;
  created_at: string;
  reviewed_at: string | null;
  user_name: string;
  user_email: string;
  username: string;
  kyc_status: string;
};

export default async function AdminKycPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = tab === "declined" ? "declined" : tab === "history" ? "history" : "pending";
  const where =
    activeTab === "pending" ? "WHERE k.status = 'pending'" : activeTab === "declined" ? "WHERE k.status = 'rejected'" : "";

  const [settings, subsRes, countsRes] = await Promise.all([
    getSettings(),
    sql<SubmissionRow>(
      `SELECT k.id, k.user_id, k.full_name, k.country, k.document_type, k.document_number, k.document_url,
              k.phone, k.status, k.reason, k.created_at, k.reviewed_at,
              u.name AS user_name, u.email AS user_email, u.username, u.kyc_status
       FROM kyc_submissions k JOIN users u ON u.id = k.user_id
       ${where}
       ORDER BY (k.status = 'pending') DESC, k.created_at DESC LIMIT 120`,
    ),
    sql<{ pending: number; rejected: number; verified: number }>(
      `SELECT
         (SELECT COUNT(*)::int FROM kyc_submissions WHERE status = 'pending') AS pending,
         (SELECT COUNT(*)::int FROM kyc_submissions WHERE status = 'rejected') AS rejected,
         (SELECT COUNT(*)::int FROM kyc_submissions WHERE status = 'verified') AS verified`,
    ),
  ]);
  const counts = countsRes.rows[0] ?? { pending: 0, rejected: 0, verified: 0 };

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Compliance desk</p>
        <h1 className="mt-1 text-2xl font-bold text-white">KYC verification</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Review identity submissions, approve or decline with a note (the user is notified and emailed), and choose
          which features require verified KYC.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Pending review", value: counts.pending, icon: Clock, accent: "text-neon-amber" },
          { label: "Declined", value: counts.rejected, icon: XCircle, accent: "text-neon-red" },
          { label: "Verified", value: counts.verified, icon: BadgeCheck, accent: "text-neon-lime" },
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
        <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">
          <ShieldCheck className="h-4 w-4" /> Verification gate settings
        </h2>
        <div className="mt-4">
          <AdminForm action={saveKycSettingsAction} className="space-y-4">
            <CheckRow
              name="kyc_gate_enabled"
              label="Enable KYC gating"
              hint="Master switch. When off, no feature requires KYC (except the Ambassador programme, which always requires verified KYC)."
              checked={settings.kyc_gate_enabled === "true"}
            />
            <div>
              <p className="label">Features that require verified KYC</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {KYC_FEATURES.map((f) => (
                  <CheckRow key={f.key} name={f.key} label={f.label} checked={settings[f.key] === "true"} />
                ))}
              </div>
            </div>
            <label className="block">
              <span className="label">Instructions shown to users</span>
              <textarea
                name="kyc_instructions"
                rows={3}
                defaultValue={settings.kyc_instructions || ""}
                className="input min-h-[90px] py-3 leading-relaxed"
                placeholder="Use a clear photo of your government-issued ID. Documents are reviewed within 24 hours."
              />
            </label>
          </AdminForm>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "pending", label: `Pending (${counts.pending})` },
          { id: "declined", label: `Declined (${counts.rejected})` },
          { id: "history", label: "All submissions" },
        ].map((t) => (
          <Link
            key={t.id}
            href={`/admin/kyc?tab=${t.id}`}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              activeTab === t.id ? "border-brand/50 bg-brand/15 text-brand-bright" : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {subsRes.rows.length === 0 ? (
        <div className="neon-card py-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">No KYC submissions in this view.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {subsRes.rows.map((k) => (
            <article key={k.id} className="neon-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">{k.full_name}</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    @{k.username} · {k.user_email}
                  </p>
                </div>
                <span
                  className={`badge ${
                    k.status === "verified"
                      ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"
                      : k.status === "rejected"
                        ? "border-neon-red/30 bg-neon-red/10 text-neon-red"
                        : "border-neon-amber/30 bg-neon-amber/10 text-neon-amber"
                  }`}
                >
                  {k.status === "rejected" ? "declined" : k.status}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <dt className="text-slate-500">Country</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{k.country}</dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <dt className="text-slate-500">Document</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{k.document_type.replace(/_/g, " ")} · {k.document_number}</dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{k.phone || "—"}</dd>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2">
                  <dt className="text-slate-500">Submitted</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">{new Date(k.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</dd>
                </div>
              </dl>

              {k.document_url && (
                <a
                  href={k.document_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-bright hover:underline"
                >
                  <ExternalLink className="h-3 w-3" /> View uploaded document
                </a>
              )}
              {k.reason && (
                <p className="mt-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">Reviewer note: </span>{k.reason}
                </p>
              )}
              {k.reviewed_at && (
                <p className="mt-1 font-mono text-[10px] text-slate-600">
                  Reviewed {new Date(k.reviewed_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
              )}

              {k.status === "pending" && <KycReviewForm id={k.id} />}
              {k.status !== "pending" && (
                <p className="mt-3 text-[11px] text-slate-500">
                  This submission has already been reviewed. You can override the account&apos;s KYC status from{" "}
                  <Link href="/admin/users" className="text-brand-bright hover:underline">User Management</Link>.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
