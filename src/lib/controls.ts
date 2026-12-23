import { getSettings } from "./settings";

export type PlatformControls = {
  maintenance_mode: boolean;
  signup_enabled: boolean;
  trading_enabled: boolean;
  deposits_enabled: boolean;
  withdrawals_enabled: boolean;
  bots_enabled: boolean;
  plans_enabled: boolean;
  transfers_enabled: boolean;
  referrals_enabled: boolean;
  announcement: string;
  support_email: string;
};

const boolKeys = [
  "maintenance_mode",
  "signup_enabled",
  "trading_enabled",
  "deposits_enabled",
  "withdrawals_enabled",
  "bots_enabled",
  "plans_enabled",
  "transfers_enabled",
  "referrals_enabled",
] as const;

export async function getControls(): Promise<PlatformControls> {
  const s = await getSettings();
  return {
    maintenance_mode: s.maintenance_mode === "true",
    signup_enabled: s.signup_enabled !== "false",
    trading_enabled: s.trading_enabled !== "false",
    deposits_enabled: s.deposits_enabled !== "false",
    withdrawals_enabled: s.withdrawals_enabled !== "false",
    bots_enabled: s.bots_enabled !== "false",
    plans_enabled: s.plans_enabled !== "false",
    transfers_enabled: s.transfers_enabled !== "false",
    referrals_enabled: s.referrals_enabled !== "false",
    announcement: s.announcement || "",
    support_email: s.support_email || "support@vornexchain.pro",
  };
}

export function isEnabled(value: string | undefined): boolean {
  return value !== "false";
}
