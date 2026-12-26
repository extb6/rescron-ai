"use client";

import { useActionState } from "react";
import { Check, Loader2, Save, Send, X } from "lucide-react";
import { saveEmailConfigAction, sendTestEmailAction, type ActionState } from "@/app/actions/admin";

type Config = {
  admin_email: string;
  email_from: string;
  email_from_name: string;
  support_email: string;
  email_enabled: string;
  resend_api_key: string;
  smtp_host: string;
  smtp_port: string;
  smtp_user: string;
  smtp_pass: string;
  smtp_secure: string;
};

export function EmailConfigForm({ config }: { config: Config }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveEmailConfigAction, {});
  const [testState, testAction, testPending] = useActionState<ActionState, FormData>(sendTestEmailAction, {});

  return (
    <div className="space-y-8">
      <form action={formAction} className="space-y-5">
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" name="email_enabled" defaultChecked={config.email_enabled !== "false"} className="h-4 w-4 accent-brand" />
          Enable event email delivery
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">Operations / admin email</span>
            <input name="admin_email" type="email" defaultValue={config.admin_email} className="input" />
            <span className="mt-1.5 block text-[11px] text-slate-500">Deposit &amp; withdrawal requests are sent here.</span>
          </label>
          <label className="block">
            <span className="label">Support email</span>
            <input name="support_email" type="email" defaultValue={config.support_email} className="input" />
          </label>
          <label className="block">
            <span className="label">Sender name</span>
            <input name="email_from_name" defaultValue={config.email_from_name} className="input" />
          </label>
          <label className="block">
            <span className="label">Sender email</span>
            <input name="email_from" type="email" defaultValue={config.email_from} className="input" />
          </label>
        </div>

        <div className="border-t border-white/10 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">Delivery provider</h3>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Add a Resend API key or SMTP credentials to deliver live emails. Environment variables take precedence over these values.
            Without a provider, every event is still logged in the outbox below.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Resend API key</span>
              <input name="resend_api_key" type="password" placeholder={config.resend_api_key ? "•••••••• (configured)" : "re_..."} className="input font-mono" />
              <span className="mt-1.5 block text-[11px] text-slate-500">Resend is tried first. If it fails, SMTP is used as a fallback.</span>
            </label>
            <label className="block">
              <span className="label">SMTP host</span>
              <input name="smtp_host" defaultValue={config.smtp_host} placeholder="smtp.example.com" className="input font-mono" />
            </label>
            <label className="block">
              <span className="label">SMTP port</span>
              <input name="smtp_port" defaultValue={config.smtp_port || "587"} className="input font-mono" />
            </label>
            <label className="block">
              <span className="label">SMTP username</span>
              <input name="smtp_user" defaultValue={config.smtp_user} className="input font-mono" />
            </label>
            <label className="block">
              <span className="label">SMTP password</span>
              <input name="smtp_pass" type="password" placeholder={config.smtp_pass ? "•••••••• (configured)" : "SMTP password / API key"} className="input font-mono" />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs text-slate-300">
              <input type="checkbox" name="smtp_secure" defaultChecked={config.smtp_secure === "true" || config.smtp_port === "465"} className="h-4 w-4 accent-brand" />
              Use implicit TLS (port 465)
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-[11px] text-slate-400">
              <input type="checkbox" name="clear_resend" className="h-3.5 w-3.5 accent-brand" />
              Remove stored Resend key
            </label>
            <label className="flex items-center gap-2 text-[11px] text-slate-400">
              <input type="checkbox" name="clear_smtp" className="h-3.5 w-3.5 accent-brand" />
              Remove stored SMTP settings
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
            {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {pending ? "Saving…" : "Save email settings"}
          </button>
          {state.error && <span className="inline-flex items-center gap-1 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>}
          {state.success && <span className="inline-flex items-center gap-1 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>}
        </div>
      </form>

      <form action={testAction} className="flex flex-wrap items-end gap-3 border-t border-white/10 pt-5">
        <label className="block min-w-[220px] flex-1">
          <span className="label">Send a test email</span>
          <input name="to" type="email" defaultValue={config.admin_email} className="input" />
        </label>
        <button type="submit" disabled={testPending} className="btn-ghost px-4 py-2.5 text-xs">
          {testPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Send test
        </button>
        {testState.error && <span className="w-full text-xs text-neon-red">{testState.error}</span>}
        {testState.success && <span className="w-full text-xs text-neon-lime">{testState.success}</span>}
      </form>
    </div>
  );
}
