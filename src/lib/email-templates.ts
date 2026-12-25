/**
 * Premium, email-client-safe HTML templates for every transactional event.
 * Inline CSS + table layout for maximum compatibility with Gmail, Outlook and Apple Mail.
 */

export type EmailEvent =
  | "welcome"
  | "referral_signup"
  | "referral_bonus"
  | "referral_level"
  | "deposit_request_admin"
  | "deposit_approved"
  | "deposit_declined"
  | "deposit_cancelled"
  | "withdrawal_request_admin"
  | "withdrawal_approved"
  | "withdrawal_declined"
  | "withdrawal_cancelled"
  | "transfer_sent"
  | "transfer_received"
  | "plan_activated"
  | "plan_earnings"
  | "plan_ended"
  | "bot_activated"
  | "bot_earnings"
  | "bot_ended"
  | "bonus_credited"
  | "bonus_transferred"
  | "balance_adjustment"
  | "password_changed"
  | "password_reset"
  | "kyc_submitted"
  | "kyc_decision"
  | "account_status"
  | "support_ticket"
  | "support_reply"
  | "announcement"
  | "direct_message"
  | "email_verification"
  | "portfolio_trade"
  | "portfolio_settled"
  | "fund_recovery_submitted"
  | "fund_recovery_review"
  | "fund_recovery_approved"
  | "fund_recovery_declined"
  | "fund_recovery_fee_confirmed"
  | "fund_recovery_completed"
  | "kyc_approved"
  | "kyc_declined"
  | "ambassador_request"
  | "ambassador_fee_received"
  | "ambassador_approved"
  | "ambassador_declined"
  | "ambassador_downgraded"
  | "ambassador_task";

export type EmailEventMeta = {
  label: string;
  category: "Account" | "Wallet" | "Referrals" | "Earnings" | "Plans" | "Operations" | "Support" | "Trading" | "Recovery" | "Ambassador" | "Verification";
  badge: string;
  accent: string;
  headline: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
};

export const EMAIL_EVENTS: Record<EmailEvent, EmailEventMeta> = {
  welcome: {
    label: "Welcome aboard",
    category: "Account",
    badge: "ACCOUNT READY",
    accent: "#3b8cff",
    headline: "Your edge starts here.",
    intro: "Welcome to VornexChain. Your account is live and every market, plan and reward is ready to explore.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  referral_signup: {
    label: "Referral joined",
    category: "Referrals",
    badge: "NEW INVITEE",
    accent: "#a855f7",
    headline: "Your network just grew.",
    intro: "Someone used your invitation link to join VornexChain. Keep sharing to climb the referral levels and unlock bigger rewards.",
    ctaLabel: "Track your referrals",
    ctaHref: "/app/referrals",
  },
  referral_bonus: {
    label: "Referral bonus earned",
    category: "Referrals",
    badge: "BONUS EARNED",
    accent: "#a855f7",
    headline: "Your network is paying off.",
    intro: "A referral reward has been added to your bonus balance. Move it to your available balance whenever you like.",
    ctaLabel: "View referral rewards",
    ctaHref: "/app/referrals",
  },
  referral_level: {
    label: "Referral level unlocked",
    category: "Referrals",
    badge: "LEVEL UP",
    accent: "#f59e0b",
    headline: "You reached a new level.",
    intro: "Your consistency built a stronger network. A level reward is waiting in your bonus balance and new plans may now be unlocked.",
    ctaLabel: "See your level tree",
    ctaHref: "/app/referrals",
  },
  deposit_request_admin: {
    label: "Deposit request (admin)",
    category: "Operations",
    badge: "ACTION REQUIRED",
    accent: "#f59e0b",
    headline: "A new deposit is awaiting review.",
    intro: "A member submitted a deposit request. Verify the transfer details before confirming it.",
    ctaLabel: "Review deposits",
    ctaHref: "/admin",
  },
  deposit_approved: {
    label: "Deposit approved",
    category: "Wallet",
    badge: "DEPOSIT APPROVED",
    accent: "#22c55e",
    headline: "Funds are in your account.",
    intro: "Your deposit has been approved and credited. Your available balance is updated and ready to put to work.",
    ctaLabel: "View transactions",
    ctaHref: "/app/transactions",
  },
  deposit_declined: {
    label: "Deposit declined",
    category: "Wallet",
    badge: "DEPOSIT DECLINED",
    accent: "#ef4444",
    headline: "We could not confirm this deposit.",
    intro: "Your deposit request was declined. If you believe this is a mistake, reach out to our support team with your reference.",
    ctaLabel: "View deposits",
    ctaHref: "/app/deposits",
  },
  deposit_cancelled: {
    label: "Deposit cancelled",
    category: "Wallet",
    badge: "CANCELLED",
    accent: "#94a3b8",
    headline: "Deposit request cancelled.",
    intro: "You cancelled this deposit request. No funds were credited. You can submit a new request at any time.",
    ctaLabel: "Start a new deposit",
    ctaHref: "/app/deposits",
  },
  withdrawal_request_admin: {
    label: "Withdrawal request (admin)",
    category: "Operations",
    badge: "ACTION REQUIRED",
    accent: "#f59e0b",
    headline: "A payout needs your attention.",
    intro: "A member requested a withdrawal. Review the wallet address and amount before processing.",
    ctaLabel: "Review withdrawals",
    ctaHref: "/admin",
  },
  withdrawal_approved: {
    label: "Withdrawal approved",
    category: "Wallet",
    badge: "WITHDRAWAL APPROVED",
    accent: "#22c55e",
    headline: "Your payout is on its way.",
    intro: "Your withdrawal has been approved and sent to the wallet you specified. Thank you for trading with us.",
    ctaLabel: "View withdrawals",
    ctaHref: "/app/withdrawals",
  },
  withdrawal_declined: {
    label: "Withdrawal declined",
    category: "Wallet",
    badge: "WITHDRAWAL DECLINED",
    accent: "#ef4444",
    headline: "Your request was declined.",
    intro: "Your withdrawal was declined and the full amount has been returned to your available balance.",
    ctaLabel: "View withdrawals",
    ctaHref: "/app/withdrawals",
  },
  withdrawal_cancelled: {
    label: "Withdrawal cancelled",
    category: "Wallet",
    badge: "CANCELLED",
    accent: "#94a3b8",
    headline: "Withdrawal request cancelled.",
    intro: "You cancelled your pending withdrawal. The reserved amount has been restored to your available balance.",
    ctaLabel: "View withdrawals",
    ctaHref: "/app/withdrawals",
  },
  transfer_sent: {
    label: "Transfer sent",
    category: "Wallet",
    badge: "TRANSFER SENT",
    accent: "#3b8cff",
    headline: "Your transfer is complete.",
    intro: "Funds have been delivered instantly to the recipient's VornexChain account.",
    ctaLabel: "View transactions",
    ctaHref: "/app/transactions",
  },
  transfer_received: {
    label: "Transfer received",
    category: "Wallet",
    badge: "FUNDS RECEIVED",
    accent: "#22c55e",
    headline: "You just received funds.",
    intro: "Another member sent funds straight to your available balance. No action needed — it is already there.",
    ctaLabel: "View transactions",
    ctaHref: "/app/transactions",
  },
  plan_activated: {
    label: "Plan activated",
    category: "Plans",
    badge: "PLAN ACTIVE",
    accent: "#3b8cff",
    headline: "Your plan is live.",
    intro: "Your allocation is active and earning. Daily returns will be credited automatically until your cycle ends.",
    ctaLabel: "View your plans",
    ctaHref: "/app/plans",
  },
  plan_earnings: {
    label: "Plan earnings",
    category: "Earnings",
    badge: "EARNINGS CREDITED",
    accent: "#22c55e",
    headline: "Your plan just earned.",
    intro: "Fresh returns from your active plan have landed in your available balance.",
    ctaLabel: "View bonuses & earnings",
    ctaHref: "/app/bonuses",
  },
  plan_ended: {
    label: "Plan ended",
    category: "Plans",
    badge: "CYCLE COMPLETE",
    accent: "#a855f7",
    headline: "Your cycle is complete.",
    intro: "Your plan has finished. All earned returns and your full capital have been returned to your available balance.",
    ctaLabel: "Explore next plan",
    ctaHref: "/app/plans",
  },
  bot_activated: {
    label: "SpotGride Bot activated",
    category: "Plans",
    badge: "SPOTGRIDE BOT LIVE",
    accent: "#a855f7",
    headline: "Your AI engine is running.",
    intro: "Capital is deployed and the strategy is working for you around the clock.",
    ctaLabel: "View SpotGride Bots",
    ctaHref: "/app/bots",
  },
  bot_earnings: {
    label: "SpotGride Bot earnings",
    category: "Earnings",
    badge: "DAILY PROFIT",
    accent: "#22c55e",
    headline: "Your AI engine delivered.",
    intro: "Today's strategy profit has been credited to your available balance.",
    ctaLabel: "View profit history",
    ctaHref: "/app/bots",
  },
  bot_ended: {
    label: "SpotGride Bot cycle ended",
    category: "Plans",
    badge: "CYCLE COMPLETE",
    accent: "#a855f7",
    headline: "Another cycle, completed.",
    intro: "Your SpotGride Bot finished its run. Total returns and capital are back in your available balance.",
    ctaLabel: "Activate another portfolio",
    ctaHref: "/app/bots",
  },
  bonus_credited: {
    label: "Bonus credited",
    category: "Earnings",
    badge: "REWARD UNLOCKED",
    accent: "#f59e0b",
    headline: "A reward just landed.",
    intro: "Bonus funds have been added to your bonus balance. Transfer them to your available balance anytime.",
    ctaLabel: "View all bonuses",
    ctaHref: "/app/bonuses",
  },
  bonus_transferred: {
    label: "Bonus transferred to balance",
    category: "Earnings",
    badge: "BONUS CLAIMED",
    accent: "#22c55e",
    headline: "Rewards, ready to use.",
    intro: "Your bonus balance has been moved into your available balance and can be used or withdrawn right away.",
    ctaLabel: "View transactions",
    ctaHref: "/app/transactions",
  },
  balance_adjustment: {
    label: "Balance update",
    category: "Wallet",
    badge: "BALANCE UPDATE",
    accent: "#3b8cff",
    headline: "Your balance was updated.",
    intro: "An update to your account balance has been recorded below.",
    ctaLabel: "View transactions",
    ctaHref: "/app/transactions",
  },
  password_changed: {
    label: "Password changed",
    category: "Account",
    badge: "SECURITY ALERT",
    accent: "#ef4444",
    headline: "Your password changed.",
    intro: "Your account password was updated. If this wasn't you, contact support immediately.",
    ctaLabel: "Review security",
    ctaHref: "/app/settings?tab=security",
  },
  password_reset: {
    label: "Password reset requested",
    category: "Account",
    badge: "PASSWORD RESET",
    accent: "#f59e0b",
    headline: "Reset your password.",
    intro: "We received a request to reset your administrator password. Use the secure button below to choose a new one.",
    ctaLabel: "Reset password",
    ctaHref: "/admin/reset-password",
  },
  kyc_submitted: {
    label: "KYC submitted",
    category: "Account",
    badge: "VERIFICATION",
    accent: "#3b8cff",
    headline: "We received your documents.",
    intro: "Your identity verification request is in the queue. We'll let you know as soon as a decision is made.",
    ctaLabel: "View verification status",
    ctaHref: "/app/settings?tab=kyc",
  },
  kyc_decision: {
    label: "KYC decision",
    category: "Account",
    badge: "VERIFICATION UPDATE",
    accent: "#22c55e",
    headline: "An update on your verification.",
    intro: "Your identity verification has been reviewed. See the details below.",
    ctaLabel: "View verification status",
    ctaHref: "/app/settings?tab=kyc",
  },
  account_status: {
    label: "Account status",
    category: "Account",
    badge: "ACCOUNT UPDATE",
    accent: "#f59e0b",
    headline: "An update on your account.",
    intro: "There is an important update regarding your account access.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  support_ticket: {
    label: "Ticket received",
    category: "Support",
    badge: "TICKET OPENED",
    accent: "#3b8cff",
    headline: "We're on it.",
    intro: "Your support request is in our queue. Our team will follow up by email and in your notification center.",
    ctaLabel: "View help center",
    ctaHref: "/app/help",
  },
  support_reply: {
    label: "Support reply",
    category: "Support",
    badge: "NEW REPLY",
    accent: "#3b8cff",
    headline: "Our team replied.",
    intro: "There is a new response on your support ticket.",
    ctaLabel: "Read the reply",
    ctaHref: "/app/help",
  },
  announcement: {
    label: "Announcement",
    category: "Operations",
    badge: "PLATFORM UPDATE",
    accent: "#3b8cff",
    headline: "Something new from VornexChain.",
    intro: "We have an update to share with you.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  direct_message: {
    label: "Message from VornexChain",
    category: "Support",
    badge: "DIRECT MESSAGE",
    accent: "#3b8cff",
    headline: "A message from our team.",
    intro: "Our operations team sent you a direct message about your account.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  email_verification: {
    label: "Verify your email",
    category: "Verification",
    badge: "VERIFY EMAIL",
    accent: "#3b8cff",
    headline: "Confirm your email address.",
    intro: "Click the button below to verify your email and keep your contact details up to date.",
    ctaLabel: "Verify email",
    ctaHref: "/app",
  },
  portfolio_trade: {
    label: "Trade portfolio update",
    category: "Trading",
    badge: "TRADE ACTIVE",
    accent: "#2dd4a7",
    headline: "Your trade is live.",
    intro: "Your portfolio trade is running. Profit accumulates while the trade is active and settles automatically when the timer ends.",
    ctaLabel: "View trade portfolio",
    ctaHref: "/app/portfolio",
  },
  portfolio_settled: {
    label: "Trade settled",
    category: "Trading",
    badge: "TRADE SETTLED",
    accent: "#2dd4a7",
    headline: "Your trade has settled.",
    intro: "The trade reached its end time and the payout has been credited to your available balance.",
    ctaLabel: "View trade history",
    ctaHref: "/app/portfolio/history",
  },
  fund_recovery_submitted: {
    label: "Fund recovery request received",
    category: "Recovery",
    badge: "REQUEST RECEIVED",
    accent: "#fbbf24",
    headline: "We received your fund recovery request.",
    intro: "Your request is waiting for review by our recovery desk. You will receive another email once a decision is made.",
    ctaLabel: "Track your request",
    ctaHref: "/app/recovery",
  },
  fund_recovery_review: {
    label: "Fund recovery under review",
    category: "Recovery",
    badge: "UNDER REVIEW",
    accent: "#fbbf24",
    headline: "Your recovery case is under review.",
    intro: "Our compliance team is reviewing the details you submitted.",
    ctaLabel: "View request",
    ctaHref: "/app/recovery",
  },
  fund_recovery_approved: {
    label: "Fund recovery approved",
    category: "Recovery",
    badge: "APPROVED",
    accent: "#a3e635",
    headline: "Your fund recovery request was approved.",
    intro: "Pay the data-mining fee using the wallet details in your dashboard, then submit the payment reference to begin cloud data mining.",
    ctaLabel: "Pay data-mining fee",
    ctaHref: "/app/recovery",
  },
  fund_recovery_declined: {
    label: "Fund recovery declined",
    category: "Recovery",
    badge: "DECLINED",
    accent: "#fb7185",
    headline: "Your fund recovery request was declined.",
    intro: "After reviewing your submission we are unable to proceed with this recovery request.",
    ctaLabel: "View details",
    ctaHref: "/app/recovery",
  },
  fund_recovery_fee_confirmed: {
    label: "Data-mining fee confirmed",
    category: "Recovery",
    badge: "MINING STARTED",
    accent: "#22d3ee",
    headline: "Payment confirmed — cloud data mining has begun.",
    intro: "Our cloud data-mining nodes are now tracing your assets. Follow every step from your dashboard.",
    ctaLabel: "Track progress",
    ctaHref: "/app/recovery",
  },
  fund_recovery_completed: {
    label: "Fund recovery completed",
    category: "Recovery",
    badge: "RECOVERY COMPLETE",
    accent: "#a3e635",
    headline: "Your recovery process is complete.",
    intro: "The recovery investigation has finished and the outcome has been recorded on your case.",
    ctaLabel: "View final report",
    ctaHref: "/app/recovery",
  },
  kyc_approved: {
    label: "Identity verified",
    category: "Verification",
    badge: "KYC APPROVED",
    accent: "#a3e635",
    headline: "Your identity is verified.",
    intro: "KYC verification is complete. Restricted features and the Ambassador programme are now available to you.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  kyc_declined: {
    label: "KYC declined",
    category: "Verification",
    badge: "KYC DECLINED",
    accent: "#fb7185",
    headline: "We could not verify your identity.",
    intro: "Your KYC submission was declined. You can resubmit with clearer documents from Settings → KYC.",
    ctaLabel: "Resubmit KYC",
    ctaHref: "/app/settings?tab=kyc",
  },
  ambassador_request: {
    label: "Ambassador request received",
    category: "Ambassador",
    badge: "AMBASSADOR",
    accent: "#fbbf24",
    headline: "Your Ambassador application is in.",
    intro: "We received your request to become a VornexChain Ambassador. Our team will review your eligibility after confirming your submission fee.",
    ctaLabel: "View application",
    ctaHref: "/app/ambassador",
  },
  ambassador_fee_received: {
    label: "Ambassador fee received",
    category: "Ambassador",
    badge: "FEE RECEIVED",
    accent: "#fbbf24",
    headline: "We received your Ambassador fee submission.",
    intro: "Your payment reference is with our review team. You will receive a decision shortly.",
    ctaLabel: "View application",
    ctaHref: "/app/ambassador",
  },
  ambassador_approved: {
    label: "Welcome, Ambassador",
    category: "Ambassador",
    badge: "AMBASSADOR APPROVED",
    accent: "#fbbf24",
    headline: "Welcome to the Ambassador circle.",
    intro: "Your account has been upgraded to Ambassador. Your boosted commission, privileges and ambassador tasks are now live.",
    ctaLabel: "Open Ambassador hub",
    ctaHref: "/app/ambassador",
  },
  ambassador_declined: {
    label: "Ambassador application declined",
    category: "Ambassador",
    badge: "APPLICATION DECLINED",
    accent: "#fb7185",
    headline: "Your Ambassador application was not approved.",
    intro: "After reviewing your application we are unable to approve it at this time. You can apply again once you meet the requirements.",
    ctaLabel: "View details",
    ctaHref: "/app/ambassador",
  },
  ambassador_downgraded: {
    label: "Ambassador status updated",
    category: "Ambassador",
    badge: "ACCOUNT UPDATE",
    accent: "#3b8cff",
    headline: "Your Ambassador status has changed.",
    intro: "Your account has been returned to a standard trader account. Thank you for representing VornexChain.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
  },
  ambassador_task: {
    label: "Ambassador task update",
    category: "Ambassador",
    badge: "AMBASSADOR TASK",
    accent: "#fbbf24",
    headline: "An ambassador task has been updated.",
    intro: "Check your Ambassador hub for the latest tasks, rewards and progress.",
    ctaLabel: "Open Ambassador hub",
    ctaHref: "/app/ambassador",
  },
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type RenderEmailInput = {
  event: EmailEvent;
  baseUrl: string;
  name?: string;
  headline?: string;
  intro?: string;
  message?: string;
  details?: { label: string; value: string }[];
  ctaLabel?: string;
  ctaHref?: string;
  footnote?: string;
};

export function renderEmailHtml(input: RenderEmailInput): string {
  const meta = EMAIL_EVENTS[input.event];
  const logoUrl = `${input.baseUrl}/brand/vornex-logo.png`;
  const markUrl = `${input.baseUrl}/brand/vornex-mark.png`;
  const accent = meta.accent;
  const headline = escapeHtml(input.headline || meta.headline);
  const intro = escapeHtml(input.intro || meta.intro);
  const greeting = input.name ? `Hi ${escapeHtml(input.name.split(" ")[0])},` : "Hello,";
  const ctaLabel = escapeHtml(input.ctaLabel || meta.ctaLabel);
  const ctaHref = (input.ctaHref || meta.ctaHref).startsWith("/")
    ? `${input.baseUrl}${input.ctaHref || meta.ctaHref}`
    : input.ctaHref || `${input.baseUrl}${meta.ctaHref}`;
  const footnote = escapeHtml(input.footnote || "This message was sent to you because of activity on your VornexChain account.");

  const messageBlock = input.message
    ? `<tr><td style="padding:0 0 18px;">
         <div style="font-size:15px;line-height:1.7;color:#cbd5e1;">${escapeHtml(input.message).replace(/\n/g, "<br>")}</div>
       </td></tr>`
    : "";

  const detailsBlock =
    input.details && input.details.length > 0
      ? `<tr><td style="padding:0 0 22px;">
           <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1e2b45;border-radius:14px;background:#0a1020;border-collapse:separate;">
             ${input.details
               .map(
                 (d, i) => `<tr>
                 <td style="padding:12px 16px;border-bottom:1px solid #16223a;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#7c8da8;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(d.label)}</td>
                 <td style="padding:12px 16px;border-bottom:${i === (input.details?.length ?? 0) - 1 ? "0" : "1px solid #16223a"};font-size:14px;font-weight:600;color:#f8fafc;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(d.value)}</td>
               </tr>`,
               )
               .join("")}
           </table>
         </td></tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<title>${escapeHtml(meta.label)} · VornexChain</title>
</head>
<body style="margin:0;padding:0;background-color:#050812;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#050812;">
    <tr><td align="center" style="padding:28px 14px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border:1px solid #1b2842;border-radius:22px;background:#0b1120;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,0.55);">
        <!-- Accent bar -->
        <tr><td style="height:4px;background:linear-gradient(90deg,#3b8cff 0%,${accent} 55%,#a855f7 100%);font-size:0;line-height:0;">&nbsp;</td></tr>
        <!-- Header: perfectly centered, proportionally sized brand logo -->
        <tr><td align="center" style="padding:26px 32px 20px;border-bottom:1px solid #16223a;background:radial-gradient(ellipse at 50% 0%,rgba(59,140,255,0.12),transparent 70%);">
          <a href="${input.baseUrl}" style="display:inline-block;text-decoration:none;">
            <img src="${logoUrl}" alt="VornexChain" width="168" height="36" style="display:block;width:168px;height:36px;object-fit:contain;margin:0 auto;border:0;outline:none;text-decoration:none;">
          </a>
        </td></tr>
        <!-- Hero -->
        <tr><td style="padding:34px 36px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="background:${accent}22;border:1px solid ${accent}55;border-radius:999px;padding:6px 13px;font-size:10px;font-weight:700;letter-spacing:0.16em;color:${accent};font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${escapeHtml(meta.badge)}</td>
          </tr></table>
          <h1 style="margin:20px 0 12px;font-size:30px;line-height:1.2;letter-spacing:-0.025em;font-weight:700;color:#ffffff;">${headline}</h1>
          <p style="margin:0;font-size:15px;line-height:1.65;color:#94a3b8;">${greeting}</p>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.7;color:#cbd5e1;">${intro}</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:18px 36px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${messageBlock}
            ${detailsBlock}
          </table>
        </td></tr>
        <!-- CTA -->
        <tr><td align="center" style="padding:6px 36px 36px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td align="center" style="border-radius:12px;background:linear-gradient(135deg,#3b8cff 0%,#2563eb 100%);box-shadow:0 10px 28px rgba(59,140,255,0.32);">
              <a href="${ctaHref}" style="display:inline-block;padding:14px 30px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">${ctaLabel} &nbsp;&rarr;</a>
            </td>
          </tr></table>
        </td></tr>
        <!-- Footer -->
        <tr><td style="padding:22px 32px 26px;border-top:1px solid #16223a;background:#080d19;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td align="center">
              <img src="${markUrl}" alt="VornexChain" width="28" height="25" style="display:block;width:28px;height:25px;object-fit:contain;margin:0 auto 12px;border:0;">
              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;max-width:420px;">${footnote}</p>
              <p style="margin:10px 0 0;font-size:11px;color:#475569;">&copy; ${new Date().getFullYear()} VornexChain · Precision in every move.</p>
            </td>
          </tr></table>
        </td></tr>
      </table>
      <p style="margin:18px 0 0;font-size:11px;color:#475569;text-align:center;">VornexChain · ${escapeHtml(meta.category)} notification</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function renderEmailText(input: RenderEmailInput): string {
  const meta = EMAIL_EVENTS[input.event];
  const lines = [
    `VornexChain — ${meta.label}`,
    "",
    input.headline || meta.headline,
    "",
    input.intro || meta.intro,
  ];
  if (input.message) lines.push("", input.message);
  if (input.details?.length) {
    lines.push("");
    for (const d of input.details) lines.push(`${d.label}: ${d.value}`);
  }
  const ctaLabel = input.ctaLabel || meta.ctaLabel;
  const rawCtaHref = input.ctaHref || meta.ctaHref;
  const ctaHref = rawCtaHref.startsWith("/") ? `${input.baseUrl}${rawCtaHref}` : rawCtaHref;
  lines.push("", `${ctaLabel}: ${ctaHref}`);
  return lines.join("\n");
}
