export function money(value: number, opts: { compact?: boolean } = {}): string {
  const n = Number.isFinite(value) ? value : 0;
  if (opts.compact && Math.abs(n) >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(n);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function signedMoney(value: number): string {
  const n = Number.isFinite(value) ? value : 0;
  const abs = money(Math.abs(n));
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${abs}`;
}

export function compactNum(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-US", { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(value);
}

export function priceStr(value: number, decimals = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function num(value: number, digits = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function pct(value: number, digits = 2): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function shortDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function dateTime(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export function timeAgo(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const diff = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

/** Clean user-facing status wording — never references who performed an action. */
export function statusLabel(status: string): string {
  switch (String(status).toLowerCase()) {
    case "completed":
    case "approved":
    case "paid":
      return "Approved";
    case "rejected":
    case "declined":
      return "Declined";
    case "cancelled":
    case "canceled":
      return "Cancelled";
    case "pending":
      return "Pending";
    case "active":
      return "Active";
    case "available":
      return "Available";
    case "transferred":
      return "Transferred";
    case "liquidated":
      return "Liquidated";
    default:
      return status;
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case "completed":
    case "active":
    case "approved":
    case "verified":
      return "text-neon-lime border-neon-lime/30 bg-neon-lime/10";
    case "pending":
    case "processing":
      return "text-neon-amber border-neon-amber/30 bg-neon-amber/10";
    case "rejected":
    case "failed":
    case "cancelled":
      return "text-neon-red border-neon-red/30 bg-neon-red/10";
    default:
      return "text-slate-300 border-white/10 bg-white/5";
  }
}
