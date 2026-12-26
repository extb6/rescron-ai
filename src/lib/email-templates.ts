/**
 * Premium, email-client-safe HTML templates for every transactional event.
 * Inline CSS + table layout for maximum compatibility with Gmail, Outlook and Apple Mail.
 */

import { money } from "./format";

export type EmailEvent =
  | "welcome"
  | "referral_signup"
  | "referral_bonus"
  | "referral_level"
  | "deposit_submitted"
  | "deposit_request_admin"
  | "deposit_approved"
  | "deposit_declined"
  | "deposit_cancelled"
  | "withdrawal_submitted"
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
  | "login_alert"
  | "email_verified"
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
  | "trade_account"
  | "trade_suspended"
  | "trade_reactivated"
  | "position_opened"
  | "position_closed"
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
  /** Internal operations / admin emails never show member promotions. */
  internal?: boolean;
};

export const EMAIL_EVENTS: Record<EmailEvent, EmailEventMeta> = {
  welcome: {
    label: "Welcome aboard",
    category: "Account",
    badge: "ACCOUNT READY",
    accent: "#3b8cff",
    headline: "Your edge starts here.",
    intro:
      "Welcome to VornexChain — an all-in-one financial ecosystem for trading, managed auto-trading plans and portfolio tools. Your account is live, and you can start earning with as little as $50.",
    ctaLabel: "Open your dashboard",
    ctaHref: "/app",
  },
  referral_signup: {
    label: "Referral joined",
    category: "Referrals",
    badge: "NEW INVITEE",
    accent: "#a855f7",
    headline: "Your network just grew.",
    intro:
      "Someone used your invitation link to join VornexChain. Keep sharing to climb the referral levels and unlock bigger cash rewards — you earn commission when they fund their account.",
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
  deposit_submitted: {
    label: "Deposit request submitted",
    category: "Wallet",
    badge: "DEPOSIT PENDING",
    accent: "#f59e0b",
    headline: "We received your deposit request.",
    intro:
      "Send the exact amount to the payment details in your dashboard. Your balance is credited as soon as the transfer is confirmed by our team.",
    ctaLabel: "View deposit details",
    ctaHref: "/app/deposits",
  },
  deposit_request_admin: {
    label: "Deposit request (admin)",
    category: "Operations",
    badge: "ACTION REQUIRED",
    accent: "#f59e0b",
    headline: "A new deposit is awaiting review.",
    intro: "A member submitted a deposit request. Verify the transfer details before confirming it.",
    ctaLabel: "Review deposits",
    ctaHref: "/admin/deposits",
    internal: true,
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
  withdrawal_submitted: {
    label: "Withdrawal request submitted",
    category: "Wallet",
    badge: "PAYOUT PENDING",
    accent: "#f59e0b",
    headline: "Your payout request is queued.",
    intro:
      "Your withdrawal is waiting for review by our operations team. The amount is reserved from your balance and you will be emailed as soon as it is processed.",
    ctaLabel: "Track your withdrawal",
    ctaHref: "/app/withdrawals",
  },
  withdrawal_request_admin: {
    label: "Withdrawal request (admin)",
    category: "Operations",
    badge: "ACTION REQUIRED",
    accent: "#f59e0b",
    headline: "A payout needs your attention.",
    intro: "A member requested a withdrawal. Review the wallet address and amount before processing.",
    ctaLabel: "Review withdrawals",
    ctaHref: "/admin/withdrawals",
    internal: true,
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
    intro: "Your allocation is active and earning. Returns will be credited automatically on the plan's payout schedule until your cycle ends.",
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
    ctaLabel: "View your plans",
    ctaHref: "/app/plans",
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
    internal: true,
  },
  login_alert: {
    label: "New sign-in",
    category: "Account",
    badge: "SECURITY ALERT",
    accent: "#3b8cff",
    headline: "New sign-in to your account.",
    intro: "Your VornexChain account was just accessed. If this was you, no action is needed. If not, change your password right away.",
    ctaLabel: "Review security",
    ctaHref: "/app/settings?tab=security",
  },
  email_verified: {
    label: "Email verified",
    category: "Account",
    badge: "EMAIL CONFIRMED",
    accent: "#22c55e",
    headline: "Your email is verified.",
    intro: "Thanks for confirming your address. Account alerts, receipts and payout updates will always reach this inbox.",
    ctaLabel: "Open dashboard",
    ctaHref: "/app",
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
  trade_account: {
    label: "Trade account activated",
    category: "Trading",
    badge: "ACCOUNT ACTIVE",
    accent: "#2dd4a7",
    headline: "Your trade account is ready.",
    intro: "Your dedicated trading terminal is live. Open it to place your first trade with live pricing and automatic settlement.",
    ctaLabel: "Open trade terminal",
    ctaHref: "/app/portfolio",
  },
  trade_suspended: {
    label: "Trade suspended",
    category: "Trading",
    badge: "TRADE PAUSED",
    accent: "#f59e0b",
    headline: "Your trade has been paused.",
    intro: "Profit accumulation is paused on this trade while the desk reviews it. Your capital remains safe and the timer is frozen.",
    ctaLabel: "View trade portfolio",
    ctaHref: "/app/portfolio",
  },
  trade_reactivated: {
    label: "Trade reactivated",
    category: "Trading",
    badge: "TRADE RESUMED",
    accent: "#22c55e",
    headline: "Your trade is active again.",
    intro: "The desk has resumed this trade. Profit accumulation continues and the end time has been extended by the paused period.",
    ctaLabel: "View trade portfolio",
    ctaHref: "/app/portfolio",
  },
  position_opened: {
    label: "Position opened",
    category: "Trading",
    badge: "POSITION OPEN",
    accent: "#2dd4a7",
    headline: "Your position is live.",
    intro: "Your market position is open. Track live P&L in the trading terminal and close it whenever you choose.",
    ctaLabel: "Open trading terminal",
    ctaHref: "/app/trade",
  },
  position_closed: {
    label: "Position closed",
    category: "Trading",
    badge: "POSITION CLOSED",
    accent: "#2dd4a7",
    headline: "Your position has closed.",
    intro: "The position is closed and your payout has been credited to your available balance.",
    ctaLabel: "View trading terminal",
    ctaHref: "/app/trade",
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
    headline: "A new ambassador task is live.",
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

export type EmailPlanCard = {
  id: number;
  name: string;
  sector: string;
  amount: string;
  daily: string;
  duration: number;
  payout: string;
  href: string;
};

export type EmailFeature = { title: string; body: string };
export type EmailStep = { title: string; body: string };

export type EmailReferralLevel = {
  level: number;
  name: string;
  minReferrals: number;
  bonus: number;
};

export type EmailReferralPromo = {
  pct: number;
  levels: EmailReferralLevel[];
  maxBonus: number;
  bannerUrl: string;
  href: string;
  example: { invites: number; deposit: number; commission: number; bonus: number; total: number };
  progress?: {
    invites: number;
    earned: number;
    nextName?: string;
    nextAt?: number;
    nextBonus?: number;
  };
};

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
  about?: string;
  features?: EmailFeature[];
  steps?: EmailStep[];
  plans?: EmailPlanCard[];
  referral?: EmailReferralPromo | null;
};

const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

function absoluteUrl(baseUrl: string, href: string): string {
  return href.startsWith("/") ? `${baseUrl}${href}` : href;
}

function renderDetails(details: { label: string; value: string }[]): string {
  return `<tr><td style="padding:0 0 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1e2b45;border-radius:14px;background-color:#0a1020;border-collapse:separate;">
      ${details
        .map(
          (d, i) => `<tr>
        <td style="padding:12px 16px;border-bottom:${i === details.length - 1 ? "0" : "1px solid #16223a"};font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};vertical-align:top;width:38%;">${escapeHtml(d.label)}</td>
        <td style="padding:12px 16px;border-bottom:${i === details.length - 1 ? "0" : "1px solid #16223a"};font-size:13px;font-weight:600;color:#f8fafc;text-align:right;font-family:${MONO};word-break:break-word;vertical-align:top;">${escapeHtml(d.value)}</td>
      </tr>`,
        )
        .join("")}
    </table>
  </td></tr>`;
}

function renderAbout(about: string): string {
  return `<tr><td style="padding:0 0 22px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1b2a46;border-radius:16px;background-color:#0a1224;">
      <tr><td style="padding:20px 22px;">
        <p style="margin:0 0 8px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7db7ff;font-family:${MONO};">ABOUT VORNEXCHAIN</p>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#cbd5e1;">${escapeHtml(about)}</p>
      </td></tr>
    </table>
  </td></tr>`;
}

function renderFeatures(features: EmailFeature[]): string {
  const rows: string[] = [];
  for (let i = 0; i < features.length; i += 2) {
    const left = features[i];
    const right = features[i + 1];
    const cell = (f?: EmailFeature) =>
      f
        ? `<td width="50%" valign="top" style="padding:0 5px 10px;${right ? "" : "width:100%;"}">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1b2a46;border-radius:14px;background-color:#0a1224;">
              <tr><td style="padding:14px 15px;">
                <p style="margin:0 0 5px;font-size:13px;font-weight:700;color:#f8fafc;">${escapeHtml(f.title)}</p>
                <p style="margin:0;font-size:11.5px;line-height:1.6;color:#93a4bd;">${escapeHtml(f.body)}</p>
              </td></tr>
            </table>
          </td>`
        : `<td width="50%" style="padding:0 5px 10px;">&nbsp;</td>`;
    rows.push(`<tr>${cell(left)}${right ? cell(right) : cell(undefined)}</tr>`);
  }
  return `<tr><td style="padding:0 0 18px;">
    <p style="margin:0 0 10px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7db7ff;font-family:${MONO};">WHAT YOU CAN DO</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 -5px;">${rows.join("")}</table>
  </td></tr>`;
}

function renderSteps(steps: EmailStep[]): string {
  return `<tr><td style="padding:0 0 18px;">
    <p style="margin:0 0 10px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7db7ff;font-family:${MONO};">START EARNING WITH LITTLE CAPITAL</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1b2a46;border-radius:14px;background-color:#0a1224;">
      ${steps
        .map(
          (s, i) => `<tr>
        <td width="46" valign="top" style="padding:${i === 0 ? "16px" : "8px"} 0 ${i === steps.length - 1 ? "16px" : "8px"} 18px;">
          <div style="width:28px;height:28px;line-height:28px;text-align:center;border-radius:8px;background-color:#14243f;border:1px solid #2b4a7a;color:#7db7ff;font-size:11px;font-weight:700;font-family:${MONO};">0${i + 1}</div>
        </td>
        <td valign="top" style="padding:${i === 0 ? "15px" : "7px"} 18px ${i === steps.length - 1 ? "15px" : "7px"} 4px;">
          <p style="margin:0 0 3px;font-size:13px;font-weight:700;color:#f8fafc;">${escapeHtml(s.title)}</p>
          <p style="margin:0;font-size:12px;line-height:1.6;color:#93a4bd;">${escapeHtml(s.body)}</p>
        </td>
      </tr>`,
        )
        .join("")}
    </table>
  </td></tr>`;
}

function renderPlans(plans: EmailPlanCard[], baseUrl: string): string {
  const cards = plans
    .map(
      (p) => `<tr><td style="padding:0 0 10px;">
      <a href="${escapeHtml(absoluteUrl(baseUrl, p.href))}" target="_blank" style="display:block;text-decoration:none;border:1px solid #1e2b45;border-radius:14px;background-color:#0a1020;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td valign="top" style="padding:14px 16px;">
              <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};">${escapeHtml(p.sector)}</p>
              <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#ffffff;">${escapeHtml(p.name)}</p>
              <p style="margin:4px 0 0;font-size:11.5px;line-height:1.5;color:#93a4bd;">${escapeHtml(p.amount)} · ${p.duration}-day cycle · ${escapeHtml(p.payout)}</p>
            </td>
            <td valign="top" align="right" style="padding:14px 16px;white-space:nowrap;">
              <p style="margin:0;font-size:19px;font-weight:700;color:#5ba8ff;font-family:${MONO};white-space:nowrap;">${escapeHtml(p.daily)}</p>
              <p style="margin:2px 0 0;font-size:8.5px;letter-spacing:0.12em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};">DAILY RETURN</p>
              <p style="margin:8px 0 0;font-size:11px;font-weight:700;color:#e2e8f0;">View plan &rarr;</p>
            </td>
          </tr>
        </table>
      </a>
    </td></tr>`,
    )
    .join("");

  return `<tr><td style="padding:0 0 14px;">
    <p style="margin:0 0 10px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#7db7ff;font-family:${MONO};">PLANS YOU CAN START WITH</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${cards}</table>
    <p style="margin:2px 0 0;font-size:12px;line-height:1.6;color:#93a4bd;">
      Tap any plan to open it on the plans page, or
      <a href="${escapeHtml(baseUrl)}/plans" target="_blank" style="color:#7db7ff;font-weight:700;text-decoration:underline;">explore all plans &rarr;</a>
    </p>
  </td></tr>`;
}

function renderReferralPromo(promo: EmailReferralPromo, baseUrl: string, accent: string): string {
  const href = absoluteUrl(baseUrl, promo.href);
  const levels = promo.levels
    .map(
      (l) => `<tr>
      <td style="padding:7px 10px;border-bottom:1px solid #16223a;font-size:12px;font-weight:700;color:#f8fafc;font-family:${MONO};white-space:nowrap;">${l.minReferrals} ${l.minReferrals === 1 ? "invite" : "invites"}</td>
      <td style="padding:7px 10px;border-bottom:1px solid #16223a;font-size:12px;color:#93a4bd;">${escapeHtml(l.name)}</td>
      <td align="right" style="padding:7px 10px;border-bottom:1px solid #16223a;font-size:12px;font-weight:700;color:#7cf5c0;font-family:${MONO};white-space:nowrap;">+${escapeHtml(money(l.bonus))}</td>
    </tr>`,
    )
    .join("");

  const progress = promo.progress
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">
        <tr><td style="padding:10px 12px;border-radius:10px;background-color:#101d36;border:1px solid #22375c;font-size:12px;line-height:1.6;color:#cbd5e1;">
          You have invited <strong style="color:#ffffff;">${promo.progress.invites}</strong> ${promo.progress.invites === 1 ? "member" : "members"} and earned
          <strong style="color:#7cf5c0;">${escapeHtml(money(promo.progress.earned))}</strong> so far.
          ${
            promo.progress.nextAt
              ? `Next reward: <strong style="color:#ffffff;">${escapeHtml(money(promo.progress.nextBonus ?? 0))}</strong> at ${promo.progress.nextAt} ${promo.progress.nextAt === 1 ? "invite" : "invites"}.`
              : "Top level unlocked — keep inviting to earn unlimited commission."
          }
        </td></tr>
      </table>`
    : "";

  const ladder = promo.levels.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1e2b45;border-radius:12px;background-color:#080e1c;border-collapse:separate;margin:0 0 12px;">
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #1e2b45;font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};">INVITES</td>
          <td style="padding:8px 10px;border-bottom:1px solid #1e2b45;font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};">LEVEL</td>
          <td align="right" style="padding:8px 10px;border-bottom:1px solid #1e2b45;font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:#7c8da8;font-family:${MONO};">CASH BONUS</td>
        </tr>
        ${levels}
      </table>`
    : "";

  return `<tr><td style="padding:8px 36px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #24365a;border-radius:18px;background-color:#0a1224;overflow:hidden;border-collapse:separate;">
      <tr><td style="padding:0;">
        <a href="${escapeHtml(href)}" target="_blank" style="display:block;text-decoration:none;">
          <img src="${escapeHtml(promo.bannerUrl)}" alt="VornexChain referral programme — invite friends and earn more" width="528" style="display:block;width:100%;max-width:528px;height:auto;border:0;outline:none;text-decoration:none;">
        </a>
      </td></tr>
      <tr><td style="padding:18px 22px 22px;">
        <p style="margin:0 0 6px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${accent};font-family:${MONO};">REFERRAL PROGRAMME</p>
        <p style="margin:0 0 8px;font-size:19px;line-height:1.3;font-weight:700;color:#ffffff;">Earn more by inviting new members.</p>
        <p style="margin:0 0 14px;font-size:13px;line-height:1.65;color:#cbd5e1;">
          Earn <strong style="color:#ffffff;">${promo.pct}% commission</strong> every time someone you invite makes their first deposit — paid straight to your bonus balance with no cap${promo.maxBonus > 0 ? `, plus up to <strong style="color:#7cf5c0;">${escapeHtml(money(promo.maxBonus))}</strong> in level cash bonuses` : ""}.
        </p>
        ${progress}
        ${ladder}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;">
          <tr><td style="padding:10px 12px;border-radius:10px;background-color:#0c1a2e;border:1px solid #1d3557;font-size:12px;line-height:1.6;color:#cbd5e1;">
            <strong style="color:#7db7ff;">Example:</strong> invite ${promo.example.invites} friends who each deposit ${escapeHtml(money(promo.example.deposit))} &rarr;
            ${escapeHtml(money(promo.example.commission))} commission${promo.example.bonus > 0 ? ` + ${escapeHtml(money(promo.example.bonus))} level bonus` : ""} =
            <strong style="color:#7cf5c0;">${escapeHtml(money(promo.example.total))}</strong>.
          </td></tr>
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td align="center" style="border-radius:10px;background-color:#2563eb;background-image:linear-gradient(135deg,#3b8cff,#7c3aed);">
            <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:12px 22px;font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">Start inviting &nbsp;&rarr;</a>
          </td>
        </tr></table>
      </td></tr>
    </table>
  </td></tr>`;
}

export function renderEmailHtml(input: RenderEmailInput): string {
  const meta = EMAIL_EVENTS[input.event];
  const logoUrl = `${input.baseUrl}/brand/email/vornex-logo-email.png`;
  const markUrl = `${input.baseUrl}/brand/email/vornex-mark-email.png`;
  const accent = meta.accent;
  const headline = escapeHtml(input.headline || meta.headline);
  const intro = escapeHtml(input.intro || meta.intro);
  const greeting = input.name ? `Hi ${escapeHtml(input.name.split(" ")[0])},` : "Hello,";
  const ctaLabel = escapeHtml(input.ctaLabel || meta.ctaLabel);
  const ctaHref = escapeHtml(absoluteUrl(input.baseUrl, input.ctaHref || meta.ctaHref));
  const footnote = escapeHtml(input.footnote || "This message was sent to you because of activity on your VornexChain account.");
  const preheader = escapeHtml((input.intro || meta.intro).replace(/\s+/g, " ").slice(0, 150));
  const showPromo = Boolean(input.referral) && !meta.internal;

  const messageBlock = input.message
    ? `<tr><td style="padding:0 0 18px;">
         <div style="font-size:14px;line-height:1.7;color:#cbd5e1;">${escapeHtml(input.message).replace(/\n/g, "<br>")}</div>
       </td></tr>`
    : "";

  const detailsBlock = input.details && input.details.length > 0 ? renderDetails(input.details) : "";
  const aboutBlock = input.about ? renderAbout(input.about) : "";
  const featuresBlock = input.features && input.features.length > 0 ? renderFeatures(input.features) : "";
  const stepsBlock = input.steps && input.steps.length > 0 ? renderSteps(input.steps) : "";
  const plansBlock = input.plans && input.plans.length > 0 ? renderPlans(input.plans, input.baseUrl) : "";
  const promoBlock = showPromo && input.referral ? renderReferralPromo(input.referral, input.baseUrl, accent) : "";

  const footerLink = (href: string, label: string) =>
    `<a href="${escapeHtml(absoluteUrl(input.baseUrl, href))}" target="_blank" style="color:#7c8da8;text-decoration:none;font-size:11px;font-weight:600;">${label}</a>`;
  const footerLinks = meta.internal
    ? `${footerLink("/admin", "Admin console")} &nbsp;·&nbsp; ${footerLink("/admin/emails", "Email flow")}`
    : `${footerLink("/app", "Dashboard")} &nbsp;·&nbsp; ${footerLink("/plans", "Plans")} &nbsp;·&nbsp; ${footerLink("/app/referrals", "Referrals")} &nbsp;·&nbsp; ${footerLink("/app/help", "Support")}`;

  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(meta.label)} · VornexChain</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
</head>
<body style="margin:0;padding:0;width:100%;background-color:#050812;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;color:#050812;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#050812;">
    <tr><td align="center" style="padding:28px 12px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;border:1px solid #1b2842;border-radius:22px;background-color:#0b1120;overflow:hidden;">
        <!-- Accent bar -->
        <tr><td height="4" style="height:4px;background-color:${accent};background-image:linear-gradient(90deg,#3b8cff 0%,${accent} 55%,#a855f7 100%);font-size:0;line-height:0;">&nbsp;</td></tr>
        <!-- Header: centered brand logo -->
        <tr><td align="center" style="padding:26px 32px 20px;border-bottom:1px solid #16223a;background-color:#0a1020;background-image:radial-gradient(ellipse at 50% 0%,rgba(59,140,255,0.16),rgba(10,16,32,0) 72%);">
          <a href="${escapeHtml(input.baseUrl)}" target="_blank" style="display:inline-block;text-decoration:none;">
            <img src="${escapeHtml(logoUrl)}" alt="VornexChain" width="176" height="37" style="display:block;width:176px;height:37px;object-fit:contain;margin:0 auto;border:0;outline:none;text-decoration:none;">
          </a>
        </td></tr>
        <!-- Hero -->
        <tr><td style="padding:34px 36px 8px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="background-color:${accent}22;border:1px solid ${accent}55;border-radius:999px;padding:6px 13px;font-size:10px;font-weight:700;letter-spacing:0.16em;color:${accent};font-family:${MONO};">${escapeHtml(meta.badge)}</td>
          </tr></table>
          <h1 style="margin:20px 0 12px;font-size:30px;line-height:1.2;letter-spacing:-0.025em;font-weight:700;color:#ffffff;">${headline}</h1>
          <p style="margin:0;font-size:15px;line-height:1.65;color:#94a3b8;">${greeting}</p>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.7;color:#cbd5e1;">${intro}</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:20px 36px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            ${messageBlock}
            ${detailsBlock}
            ${aboutBlock}
            ${featuresBlock}
            ${stepsBlock}
            ${plansBlock}
          </table>
        </td></tr>
        <!-- CTA -->
        <tr><td align="center" style="padding:6px 36px 30px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td align="center" style="border-radius:12px;background-color:#2563eb;background-image:linear-gradient(135deg,#3b8cff 0%,#2563eb 100%);">
              <a href="${ctaHref}" target="_blank" style="display:inline-block;padding:14px 30px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">${ctaLabel} &nbsp;&rarr;</a>
            </td>
          </tr></table>
        </td></tr>
        ${promoBlock}
        <!-- Footer -->
        <tr><td style="padding:22px 32px 26px;border-top:1px solid #16223a;background-color:#080d19;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td align="center">
              <img src="${escapeHtml(markUrl)}" alt="VornexChain" width="26" height="23" style="display:block;width:26px;height:23px;object-fit:contain;margin:0 auto 12px;border:0;outline:none;">
              <p style="margin:0 0 12px;font-size:12px;line-height:1.6;color:#64748b;max-width:420px;">${footnote}</p>
              <p style="margin:0 0 12px;font-size:11px;line-height:1.6;color:#7c8da8;">
                ${footerLinks}
              </p>
              <p style="margin:0;font-size:11px;color:#475569;">&copy; ${new Date().getFullYear()} VornexChain · Precision in every move.</p>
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
  if (input.about) lines.push("", "About VornexChain", input.about);
  if (input.features?.length) {
    lines.push("", "What you can do");
    for (const f of input.features) lines.push(`• ${f.title}: ${f.body}`);
  }
  if (input.steps?.length) {
    lines.push("", "Start earning with little capital");
    input.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.title} — ${s.body}`));
  }
  if (input.plans?.length) {
    lines.push("", "Plans you can start with");
    for (const p of input.plans) {
      lines.push(`• ${p.name} (${p.sector}) — ${p.amount} · ${p.daily} daily · ${p.duration}-day cycle: ${absoluteUrl(input.baseUrl, p.href)}`);
    }
    lines.push(`All plans: ${input.baseUrl}/plans`);
  }
  const ctaLabel = input.ctaLabel || meta.ctaLabel;
  lines.push("", `${ctaLabel}: ${absoluteUrl(input.baseUrl, input.ctaHref || meta.ctaHref)}`);
  if (input.referral && !meta.internal) {
    const r = input.referral;
    lines.push(
      "",
      "EARN MORE BY INVITING NEW MEMBERS",
      `Earn ${r.pct}% commission when someone you invite makes their first deposit${r.maxBonus > 0 ? `, plus up to ${money(r.maxBonus)} in level cash bonuses` : ""}.`,
    );
    if (r.progress) {
      lines.push(
        `You have invited ${r.progress.invites} ${r.progress.invites === 1 ? "member" : "members"} and earned ${money(r.progress.earned)} so far.` +
          (r.progress.nextAt ? ` Next reward: ${money(r.progress.nextBonus ?? 0)} at ${r.progress.nextAt} ${r.progress.nextAt === 1 ? "invite" : "invites"}.` : " Top level unlocked."),
      );
    }
    if (r.levels.length) {
      for (const l of r.levels) lines.push(`• ${l.minReferrals} ${l.minReferrals === 1 ? "invite" : "invites"} — ${l.name}: +${money(l.bonus)}`);
    }
    lines.push(
      `Example: invite ${r.example.invites} friends who each deposit ${money(r.example.deposit)} → ${money(r.example.commission)} commission${r.example.bonus > 0 ? ` + ${money(r.example.bonus)} level bonus` : ""} = ${money(r.example.total)}.`,
      `Start inviting: ${absoluteUrl(input.baseUrl, r.href)}`,
    );
  }
  return lines.join("\n");
}

/** Sample promo used by the admin template gallery so previews match live emails. */
export function sampleReferralPromo(baseUrl: string): EmailReferralPromo {
  const levels = [
    { level: 1, name: "Trailblazer", minReferrals: 1, bonus: 10 },
    { level: 2, name: "Builder", minReferrals: 3, bonus: 35 },
    { level: 3, name: "Strategist", minReferrals: 5, bonus: 75 },
    { level: 4, name: "Partner", minReferrals: 10, bonus: 200 },
    { level: 5, name: "Ambassador", minReferrals: 25, bonus: 600 },
  ];
  return {
    pct: 5,
    levels,
    maxBonus: 600,
    bannerUrl: `${baseUrl}/brand/email/referral-banner.jpg`,
    href: "/app/referrals",
    example: { invites: 5, deposit: 1000, commission: 250, bonus: 75, total: 325 },
    progress: { invites: 3, earned: 85, nextName: "Strategist", nextAt: 5, nextBonus: 75 },
  };
}

/** Welcome email content shared by live sends and the admin template gallery. */
export const WELCOME_ABOUT =
  "VornexChain is an all-in-one financial ecosystem that brings global markets, managed auto-trading plans, AI-driven SpotGride Bots and instant transfers together in one secure account. Start with as little as $50 and let our systems work for you around the clock.";

export const WELCOME_FEATURES: EmailFeature[] = [
  { title: "Auto Trading Plans", body: "Managed allocations across 15 trade sectors with scheduled payouts and capital returned at cycle end." },
  { title: "SpotGride Bots", body: "AI-driven strategies that trade around the clock and credit profit automatically." },
  { title: "Trade Portfolio", body: "Dedicated Forex, Margin and Futures terminals with live pricing and automatic settlement." },
  { title: "Global Markets", body: "Stocks, ETFs, crypto, commodities and FX from one secure account." },
  { title: "Instant Transfers", body: "Send funds to any VornexChain member in seconds, fee-transparent." },
  { title: "Referral Rewards", body: "Earn 5% commission plus cash bonuses for every friend who joins and funds their account." },
];

export const WELCOME_STEPS: EmailStep[] = [
  { title: "Fund your account", body: "Deposit from just $10 with crypto. Your balance is credited as soon as the transfer is confirmed." },
  { title: "Pick a starter plan", body: "Plans start at $50. Choose a sector and allocation that fits your budget." },
  { title: "Watch returns accrue", body: "Earnings are credited automatically on the plan's payout schedule." },
  { title: "Withdraw or compound", body: "Take profit whenever you like, or reinvest to grow your allocation." },
];

export const SAMPLE_WELCOME_PLANS: EmailPlanCard[] = [
  { id: 34, name: "Cash & Savings Starter", sector: "Cash & Savings", amount: "$50.00 – $999.00", daily: "0.8–1.6%", duration: 30, payout: "Daily payouts", href: "/plans?plan=34#plan-34" },
  { id: 1, name: "Stocks & ETFs Starter", sector: "Stocks & ETFs", amount: "$100.00 – $999.00", daily: "1.2–2.4%", duration: 30, payout: "Daily payouts", href: "/plans?plan=1#plan-1" },
  { id: 4, name: "Crypto Assets Starter", sector: "Crypto Assets", amount: "$100.00 – $999.00", daily: "1.4–2.6%", duration: 30, payout: "Daily payouts", href: "/plans?plan=4#plan-4" },
  { id: 7, name: "Fixed Income Starter", sector: "Fixed Income", amount: "$100.00 – $999.00", daily: "1.1–2.2%", duration: 30, payout: "Daily payouts", href: "/plans?plan=7#plan-7" },
];
