import { sql } from "./db";
import { getSettings, type SettingsMap } from "./settings";
import {
  EMAIL_EVENTS,
  WELCOME_ABOUT,
  WELCOME_FEATURES,
  WELCOME_STEPS,
  renderEmailHtml,
  renderEmailText,
  type EmailEvent,
  type EmailPlanCard,
  type EmailReferralLevel,
  type EmailReferralPromo,
} from "./email-templates";
import { sendSmtpMail } from "./smtp";
import { money } from "./format";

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
  // Always prefer the configured canonical site URL. Vercel's automatic VERCEL_URL
  // points at an immutable per-deployment host, which would end up in email links
  // and embedded images (logo, referral banner).
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim();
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
    [input.userId ?? null, input.to, input.event, input.subject, input.status, input.provider, (input.error ?? "").slice(0, 600)],
  ).then(() => undefined).catch(() => undefined);
}

function payoutLabel(value: string): string {
  if (value === "weekly") return "Weekly payouts";
  if (value === "monthly") return "Monthly payouts";
  return "Daily payouts";
}

/**
 * Build the referral promotion block shown in member emails from the live
 * referral percentage and loyalty level table.
 */
async function loadReferralPromo(
  settings: SettingsMap,
  baseUrl: string,
): Promise<Omit<EmailReferralPromo, "progress"> | null> {
  try {
    const pct = Number(settings.referral_pct || 5);
    const res = await sql<{ level: number; name: string; min_referrals: number; bonus_amount: number }>(
      `SELECT level, name, min_referrals, bonus_amount::float8 AS bonus_amount
       FROM referral_levels WHERE status = TRUE ORDER BY level ASC`,
    );
    const levels: EmailReferralLevel[] = res.rows.map((r) => ({
      level: Number(r.level),
      name: r.name,
      minReferrals: Number(r.min_referrals),
      bonus: Number(r.bonus_amount),
    }));
    const maxBonus = levels.length ? Math.max(...levels.map((l) => l.bonus)) : 0;
    const exampleLevel = levels.find((l) => l.minReferrals >= 5) ?? levels[levels.length - 1];
    const invites = exampleLevel ? Math.max(1, exampleLevel.minReferrals) : 5;
    const deposit = 1000;
    const commission = Math.round(invites * deposit * (pct / 100) * 100) / 100;
    const bonus = exampleLevel?.bonus ?? 0;
    return {
      pct,
      levels,
      maxBonus,
      bannerUrl: `${baseUrl}/brand/email/referral-banner.jpg`,
      href: "/app/referrals",
      example: {
        invites,
        deposit,
        commission,
        bonus,
        total: commission + bonus,
      },
    };
  } catch {
    return null;
  }
}

async function loadReferralProgress(
  userId: number,
  levels: EmailReferralLevel[],
): Promise<EmailReferralPromo["progress"] | undefined> {
  try {
    const [countRes, earnRes] = await Promise.all([
      sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM users WHERE referred_by = $1", [userId]),
      sql<{ total: string }>(
        "SELECT COALESCE(SUM(amount), 0)::text AS total FROM bonus_rewards WHERE user_id = $1 AND category IN ('referral','level')",
        [userId],
      ),
    ]);
    const invites = Number(countRes.rows[0]?.count ?? 0);
    const earned = Number(earnRes.rows[0]?.total ?? 0);
    const next = levels.find((l) => l.minReferrals > invites);
    return {
      invites,
      earned,
      nextName: next?.name,
      nextAt: next?.minReferrals,
      nextBonus: next?.bonus,
    };
  } catch {
    return undefined;
  }
}

/** Four low-entry plans for the welcome email, each deep-linking to the plans page. */
async function loadWelcomePlans(baseUrl: string): Promise<EmailPlanCard[]> {
  try {
    const res = await sql<{
      id: number;
      name: string;
      feature_slug: string;
      amount_type: string;
      min_amount: number;
      max_amount: number;
      fixed_amount: number;
      daily_min: number;
      daily_max: number;
      duration: number;
      payout_frequency: string;
    }>(
      `SELECT id, name, feature_slug, amount_type,
              min_amount::float8 AS min_amount, max_amount::float8 AS max_amount,
              fixed_amount::float8 AS fixed_amount,
              daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              duration, payout_frequency
       FROM plans WHERE status = TRUE
       ORDER BY CASE WHEN amount_type = 'fixed' THEN fixed_amount ELSE min_amount END ASC, id ASC
       LIMIT 4`,
    );
    if (res.rows.length === 0) return [];
    const sectorRes = await sql<{ slug: string; name: string }>("SELECT slug, name FROM sector_settings").catch(() => ({
      rows: [] as { slug: string; name: string }[],
    }));
    const names = new Map(sectorRes.rows.map((r) => [r.slug, r.name]));
    return res.rows.map((p) => {
      const amount =
        p.amount_type === "fixed"
          ? money(Number(p.fixed_amount))
          : `${money(Number(p.min_amount))} – ${money(Number(p.max_amount))}`;
      const dmin = Number(p.daily_min);
      const dmax = Number(p.daily_max);
      return {
        id: Number(p.id),
        name: p.name,
        sector: names.get(p.feature_slug) ?? p.feature_slug.replace(/-/g, " "),
        amount,
        daily: dmin === dmax ? `${dmin}%` : `${dmin}–${dmax}%`,
        duration: Number(p.duration),
        payout: payoutLabel(p.payout_frequency),
        href: `/plans?plan=${p.id}#plan-${p.id}`,
      };
    });
  } catch {
    return [];
  }
}

async function sendViaResend(input: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo: string;
}): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${input.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
      reply_to: input.replyTo || undefined,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 240)}`);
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

    // Enrich member emails with the live referral promotion and, for the welcome
    // email, company highlights + starter plans that link to the plans page.
    let referral: EmailReferralPromo | null = null;
    if (!meta.internal) {
      const promo = await loadReferralPromo(settings, baseUrl).catch(() => null);
      if (promo) {
        referral = { ...promo };
        if (input.userId && input.event.startsWith("referral_")) {
          referral.progress = await loadReferralProgress(input.userId, promo.levels);
        }
      }
    }
    const isWelcome = input.event === "welcome";
    const plans = isWelcome ? await loadWelcomePlans(baseUrl) : undefined;
    const renderInput = {
      ...input,
      baseUrl,
      referral,
      plans,
      about: isWelcome ? WELCOME_ABOUT : undefined,
      features: isWelcome ? WELCOME_FEATURES : undefined,
      steps: isWelcome ? WELCOME_STEPS : undefined,
    };
    const html = renderEmailHtml(renderInput);
    const text = renderEmailText(renderInput);

    const fromName = settings.email_from_name || "VornexChain";
    const fromEmail = settings.email_from || "no-reply@vornexchain.pro";
    const from = `${fromName} <${fromEmail}>`;
    const replyTo = settings.support_email || "support@vornexchain.pro";

    const resendKey = process.env.RESEND_API_KEY || settings.resend_api_key || "";
    const smtpHost = process.env.SMTP_HOST || settings.smtp_host || "";
    const smtpPort = Number(process.env.SMTP_PORT || settings.smtp_port || 587) || 587;
    const smtpSecure = (process.env.SMTP_SECURE || settings.smtp_secure || (smtpPort === 465 ? "true" : "false")) === "true";
    const smtpUser = process.env.SMTP_USER || settings.smtp_user || "";
    const smtpPass = process.env.SMTP_PASS || settings.smtp_pass || "";

    const attempts: { provider: string; run: () => Promise<void> }[] = [];
    if (resendKey) {
      attempts.push({
        provider: "resend",
        run: () =>
          sendViaResend({ apiKey: resendKey, from, to, subject, html, text, replyTo }),
      });
    }
    if (smtpHost) {
      attempts.push({
        provider: "smtp",
        run: () =>
          sendSmtpMail(
            {
              host: smtpHost,
              port: smtpPort,
              secure: smtpSecure,
              user: smtpUser,
              pass: smtpPass,
              from: fromEmail,
              fromName,
              replyTo,
            },
            to,
            subject,
            html,
            text,
          ),
      });
    }

    let status = "queued";
    let provider = "outbox";
    let error = "";

    if (attempts.length === 0) {
      error = "No email provider configured (set RESEND_API_KEY or SMTP_HOST in Admin → Email Flow)";
    } else {
      const errors: string[] = [];
      for (const attempt of attempts) {
        try {
          await attempt.run();
          status = "sent";
          provider = attempt.provider;
          error = "";
          break;
        } catch (err) {
          status = "failed";
          provider = attempt.provider;
          errors.push(`${attempt.provider}: ${err instanceof Error ? err.message : "delivery error"}`);
          error = errors.join(" | ");
        }
      }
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
