import { Mail, Send } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { EMAIL_EVENTS, type EmailEvent } from "@/lib/email-templates";
import { EmailConfigForm } from "@/components/admin/EmailConfigForm";
import { EmailTemplateGallery } from "@/components/admin/EmailTemplateGallery";

export const metadata = { title: "Admin · Email Flow" };
export const dynamic = "force-dynamic";

export default async function AdminEmailsPage() {
  await requireAdmin();
  const [settings, logsRes] = await Promise.all([
    getSettings(),
    sql<{ id: number; to_email: string; event: string; subject: string; status: string; provider: string; error: string; created_at: string }>(
      "SELECT id, to_email, event, subject, status, provider, error, created_at FROM email_logs ORDER BY created_at DESC LIMIT 60",
    ),
  ]);
  const logs = logsRes.rows;
  const sent = logs.filter((l) => l.status === "sent").length;
  const provider = process.env.RESEND_API_KEY || settings.resend_api_key ? "Resend" : process.env.SMTP_HOST || settings.smtp_host ? "SMTP" : "Outbox (no provider configured)";

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Transactional messaging</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Email flow &amp; templates</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          {Object.keys(EMAIL_EVENTS).length} premium event templates with the VornexChain logo perfectly sized and aligned.
          Deposit and withdrawal requests route to the operations inbox and send the member a receipt; every referral,
          plan, bot, trade, security and account event is dispatched automatically. Member emails include the referral
          programme banner and live reward amounts.
        </p>
      </div>

      {provider.startsWith("Outbox") && (
        <div className="rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.06] px-4 py-3.5 text-xs leading-relaxed text-neon-amber">
          <strong className="font-semibold">Email delivery is not active yet.</strong> No provider credentials are configured, so
          events are recorded in the outbox as <span className="font-mono">queued</span>. Add a Resend API key (verify{" "}
          <span className="font-mono">vornexchain.pro</span> under Resend → Domains first) or SMTP credentials below, save, then use{" "}
          <strong className="font-semibold">Send a test email</strong>.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active provider", value: provider },
          { label: "Templates", value: `${Object.keys(EMAIL_EVENTS).length} events` },
          { label: "Recent log entries", value: `${logs.length} (${sent} delivered)` },
        ].map((s) => (
          <div key={s.label} className="stat-tile neon-card p-5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">{s.label}</p>
            <p className="mt-2 truncate text-sm font-semibold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="neon-card">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white"><Mail className="h-4 w-4 text-brand-bright" /> Delivery configuration</h2>
        <EmailConfigForm
          config={{
            admin_email: settings.admin_email || "admin@vornexchain.pro",
            email_from: settings.email_from || "no-reply@vornexchain.pro",
            email_from_name: settings.email_from_name || "VornexChain",
            support_email: settings.support_email || "support@vornexchain.pro",
            email_enabled: settings.email_enabled || "true",
            resend_api_key: settings.resend_api_key || "",
            smtp_host: settings.smtp_host || "",
            smtp_port: settings.smtp_port || "587",
            smtp_user: settings.smtp_user || "",
            smtp_pass: settings.smtp_pass || "",
            smtp_secure: settings.smtp_secure || "false",
          }}
        />
      </section>

      <section className="neon-card">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white"><Send className="h-4 w-4 text-brand-bright" /> Premium template gallery</h2>
        {/* Empty base URL keeps preview assets same-origin, so the iframe renders on any host. */}
        <EmailTemplateGallery baseUrl="" />
      </section>

      <section className="neon-card min-w-0 overflow-hidden">
        <h2 className="text-sm font-semibold text-white">Email event log</h2>
        {logs.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">No emails queued yet. Emails appear here as platform events occur.</p>
        ) : (
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Recipient</th>
                  <th className="py-2.5 font-medium">Event</th>
                  <th className="py-2.5 font-medium">Subject</th>
                  <th className="py-2.5 font-medium">Provider</th>
                  <th className="py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 font-mono text-slate-200">{l.to_email}</td>
                    <td className="py-3 font-mono text-brand-bright">{l.event in EMAIL_EVENTS ? EMAIL_EVENTS[l.event as EmailEvent].label : l.event}</td>
                    <td className="py-3 text-slate-300">
                      {l.subject}
                      {l.error ? <span className="mt-1 block max-w-[360px] break-words font-mono text-[10px] text-neon-red/80">{l.error}</span> : null}
                    </td>
                    <td className="py-3 font-mono text-slate-500">{l.provider}</td>
                    <td className="py-3 text-right">
                      <span className={`badge ${l.status === "sent" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : l.status === "failed" ? "border-neon-red/30 bg-neon-red/10 text-neon-red" : "border-white/10 bg-white/5 text-slate-400"}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
