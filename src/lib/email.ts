import { sql } from "./db";
import { getSettings } from "./settings";
import {
  EMAIL_EVENTS,
  renderEmailHtml,
  renderEmailText,
  type EmailEvent,
} from "./email-templates";
import { sendSmtpMail } from "./smtp";

export type { EmailEvent };
export { EMAIL_EVENTS };

export type SendEmailInput = {
  to: string;
  userId?: number | null;
  event: EmailEvent;
  subject?: string;
  name?: string;
  headline?: string;
  intro?: string;
  message?: string;
  details?: { label: string; value: string }[];
  ctaLabel?: string;
  ctaHref?: string;
  footnote?: string;
  force?: boolean;
};

export function getBaseUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL;
  if (env) return env.startsWith("http") ? env.replace(/\/$/, "") : `https://${env}`;
  return "https://www.vornexchain.pro";
}

function logEmail(input: {
  userId?: number | null;
  to: string;
  event: string;
  subject: string;
  status: string;
  provider: string;
  error?: string;
}): Promise<void> {
  return sql(
    `INSERT INTO email_logs (user_id, to_email, event, subject, status, provider, error)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [input.userId ?? null, input.to, input.event, input.subject, input.status, input.provider, input.error ?? ""],
  ).then(() => undefined).catch(() => undefined);
}

/** Send a branded event email. Delivery failures never break the business action. */
export async function sendEventEmail(input: SendEmailInput): Promise<string> {
  const to = input.to.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return "invalid_address";

  try {
    const settings = await getSettings();
    if (settings.email_enabled === "false" && !input.force) {
      await logEmail({ userId: input.userId, to, event: input.event, subject: "(disabled)", status: "skipped", provider: "disabled" });
      return "skipped";
    }

    const baseUrl = getBaseUrl();
    const meta = EMAIL_EVENTS[input.event];
    const subject = input.subject || `${meta.label} · VornexChain`;
    const html = renderEmailHtml({ ...input, baseUrl });
    const text = renderEmailText({ ...input, baseUrl });

    const fromName = settings.email_from_name || "VornexChain";
    const fromEmail = settings.email_from || "no-reply@vornexchain.pro";
    const from = `${fromName} <${fromEmail}>`;

    const resendKey = process.env.RESEND_API_KEY || settings.resend_api_key || "";
    const smtpHost = process.env.SMTP_HOST || settings.smtp_host || "";

    let status = "queued";
    let provider = "outbox";
    let error = "";

    if (resendKey) {
      provider = "resend";
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from,
            to: [to],
            subject,
            html,
            text,
            reply_to: settings.support_email || undefined,
          }),
        });
        if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
        status = "sent";
      } catch (err) {
        status = "failed";
        error = err instanceof Error ? err.message : "Resend error";
      }
    } else if (smtpHost) {
      provider = "smtp";
      try {
        await sendSmtpMail(
          {
            host: smtpHost,
            port: Number(process.env.SMTP_PORT || settings.smtp_port || 587),
            secure: (process.env.SMTP_SECURE || settings.smtp_secure || "false") === "true",
            user: process.env.SMTP_USER || settings.smtp_user || "",
            pass: process.env.SMTP_PASS || settings.smtp_pass || "",
            from: fromEmail,
          },
          to,
          subject,
          html,
          text,
        );
        status = "sent";
      } catch (err) {
        status = "failed";
        error = err instanceof Error ? err.message : "SMTP error";
      }
    } else {
      status = "queued";
      provider = "outbox";
      error = "No email provider configured (set RESEND_API_KEY or SMTP_HOST in Admin → Email Flow)";
    }

    await logEmail({ userId: input.userId, to, event: input.event, subject, status, provider, error });
    return status;
  } catch {
    return "failed";
  }
}

/** Convenience helper for emailing a user by id. */
export async function sendUserEmail(
  userId: number,
  input: Omit<SendEmailInput, "to" | "userId">,
): Promise<string> {
  try {
    const res = await sql<{ name: string; email: string }>("SELECT name, email FROM users WHERE id = $1", [userId]);
    const user = res.rows[0];
    if (!user) return "user_not_found";
    return sendEventEmail({ ...input, to: user.email, userId, name: input.name ?? user.name });
  } catch {
    return "failed";
  }
}

/** Email the configured operations inbox for incoming deposit / withdrawal requests. */
export async function sendAdminEmail(
  input: Omit<SendEmailInput, "to" | "userId">,
): Promise<string> {
  const settings = await getSettings().catch(() => ({ admin_email: "admin@vornexchain.pro" }));
  const to = process.env.ADMIN_EMAIL || settings.admin_email || "admin@vornexchain.pro";
  return sendEventEmail({ ...input, to, name: input.name ?? "Operations Team" });
}
