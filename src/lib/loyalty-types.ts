export const TASK_TYPE_OPTIONS = [
  { value: "deposit_count", label: "Deposits completed", unit: "count" },
  { value: "deposit_total", label: "Total deposited (USD)", unit: "money" },
  { value: "trade_count", label: "Trades opened", unit: "count" },
  { value: "trade_volume", label: "Trading margin volume (USD)", unit: "money" },
  { value: "plan_count", label: "Plans activated", unit: "count" },
  { value: "plan_capital", label: "Plan capital allocated (USD)", unit: "money" },
  { value: "bot_count", label: "SpotGride Bots activated", unit: "count" },
  { value: "referral_count", label: "Referrals joined", unit: "count" },
  { value: "transfer_count", label: "Transfers sent", unit: "count" },
] as const;

export type TaskType = (typeof TASK_TYPE_OPTIONS)[number]["value"];

export const TASK_TYPE_VALUES: string[] = TASK_TYPE_OPTIONS.map((o) => o.value);

export function taskTypeLabel(value: string): string {
  return TASK_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value.replace(/_/g, " ");
}

export function taskTypeUnit(value: string): "count" | "money" {
  return TASK_TYPE_OPTIONS.find((o) => o.value === value)?.unit ?? "count";
}
