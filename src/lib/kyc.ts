import { getSettings } from "./settings";

export const KYC_FEATURES = [
  { key: "kyc_required_plans", feature: "plans", label: "Auto trading plans" },
  { key: "kyc_required_bots", feature: "bots", label: "SpotGride Bots" },
  { key: "kyc_required_trading", feature: "trading", label: "Trading terminal" },
  { key: "kyc_required_portfolio", feature: "portfolio", label: "Trade Portfolio accounts" },
  { key: "kyc_required_deposits", feature: "deposits", label: "Deposits" },
  { key: "kyc_required_withdrawals", feature: "withdrawals", label: "Withdrawals" },
  { key: "kyc_required_transfers", feature: "transfers", label: "Internal transfers" },
  { key: "kyc_required_recovery", feature: "recovery", label: "Fund recovery requests" },
  { key: "kyc_required_ambassador", feature: "ambassador", label: "Ambassador programme" },
] as const;

export type KycFeature = (typeof KYC_FEATURES)[number]["feature"];

export type KycGate = {
  enabled: boolean;
  features: Record<string, boolean>;
};

export async function getKycGate(): Promise<KycGate> {
  const s = await getSettings();
  const features: Record<string, boolean> = {};
  for (const item of KYC_FEATURES) {
    features[item.feature] = s.kyc_gate_enabled === "true" && s[item.key] === "true";
  }
  // Ambassador always requires verified KYC, independent of the master gate.
  features.ambassador = s.kyc_required_ambassador !== "false";
  return { enabled: s.kyc_gate_enabled === "true", features };
}

/**
 * Returns a user-facing message when the feature is blocked for this user because
 * their KYC is not verified. Returns null when access is allowed.
 */
export async function kycBlockMessage(
  user: { kyc_status: string },
  feature: KycFeature,
): Promise<string | null> {
  if (user.kyc_status === "verified") return null;
  const gate = await getKycGate();
  if (!gate.features[feature]) return null;
  return "Complete KYC verification in Settings → KYC to unlock this feature.";
}

export function kycStatusLabel(status: string): string {
  switch (status) {
    case "verified":
      return "Verified";
    case "pending":
      return "Pending review";
    case "rejected":
      return "Declined";
    default:
      return "Not submitted";
  }
}
