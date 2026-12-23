import { INSTRUMENTS, getInstrument, type Instrument } from "./instruments";

export type RangeKey = "1D" | "1W" | "1M" | "3M" | "1Y";

export interface Quote {
  symbol: string;
  slug: string;
  name: string;
  shortName: string;
  badge: string;
  category: Instrument["category"];
  exchange: string;
  currency: string;
  decimals: number;
  color: string;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
  sparkline: number[];
  updatedAt: number;
}

export interface HistoryPoint {
  t: number;
  price: number;
}

export const RANGE_CONFIG: Record<
  RangeKey,
  { label: string; points: number; stepMs: number; description: string }
> = {
  "1D": { label: "1D", points: 49, stepMs: 30 * 60 * 1000, description: "24 hours" },
  "1W": { label: "1W", points: 57, stepMs: 3 * 60 * 60 * 1000, description: "7 days" },
  "1M": { label: "1M", points: 61, stepMs: 12 * 60 * 60 * 1000, description: "30 days" },
  "3M": { label: "3M", points: 67, stepMs: 33 * 60 * 60 * 1000, description: "90 days" },
  "1Y": { label: "1Y", points: 73, stepMs: 5 * 24 * 60 * 60 * 1000, description: "1 year" },
};

export const RANGE_KEYS = Object.keys(RANGE_CONFIG) as RangeKey[];

const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 365.25 * DAY_MS;
const EPOCH = Date.UTC(2025, 0, 1);
const TICK_MS = 15_000;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seedFor(inst: Instrument): number {
  return hashString(inst.symbol) % 100_000;
}

function hashUnit(seed: number, index: number): number {
  let hash = Math.imul(index | 0, 374761393) ^ Math.imul(seed | 0, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967295;
}

/** Smooth, deterministic value noise in the range [-1, 1]. */
function smoothNoise(seed: number, x: number): number {
  const index = Math.floor(x);
  const fraction = x - index;
  const eased = fraction * fraction * (3 - 2 * fraction);
  const left = hashUnit(seed, index);
  const right = hashUnit(seed, index + 1);
  return (left + (right - left) * eased - 0.5) * 2;
}

/**
 * Deterministic simulated price. Every caller sees the same price for the same
 * timestamp, which keeps charts, quotes and fills internally consistent.
 */
export function priceAt(inst: Instrument, ts: number): number {
  const seed = seedFor(inst);
  const years = (ts - EPOCH) / YEAR_MS;
  const trend = inst.trend * years;
  const vol = inst.volatility;

  const regime = smoothNoise(seed, ts / (DAY_MS * 16)) * vol;
  const swing = smoothNoise(seed + 101, ts / (DAY_MS * 2.8)) * vol * 0.85;
  const mid = smoothNoise(seed + 211, ts / (3_600_000 * 6.5)) * vol * 0.45;
  const fast = smoothNoise(seed + 307, ts / (3_600_000 * 0.85)) * vol * 0.22;
  const micro = smoothNoise(seed + 401, ts / (60_000 * 2.5)) * vol * 0.06;

  const price = inst.basePrice * (1 + trend + regime + swing + mid + fast + micro);
  return Math.max(price, inst.basePrice * 0.05);
}

export function quoteAt(inst: Instrument, ts: number): Quote {
  const seed = seedFor(inst);
  const price = priceAt(inst, ts);
  const prevClose = priceAt(inst, ts - DAY_MS);
  const change = price - prevClose;
  const changePct = (change / prevClose) * 100;

  let high24h = price;
  let low24h = price;
  for (let i = 1; i <= 24; i += 1) {
    const sample = priceAt(inst, ts - i * (DAY_MS / 24));
    if (sample > high24h) high24h = sample;
    if (sample < low24h) low24h = sample;
  }

  const sparkline: number[] = [];
  for (let i = 23; i >= 0; i -= 1) {
    sparkline.push(priceAt(inst, ts - i * (DAY_MS / 24)));
  }

  const volumeWave =
    1 +
    0.18 * Math.sin(ts / (DAY_MS * 3.1) + seed * 0.8) +
    0.06 * Math.sin(ts / 3_600_000 + seed * 1.3);

  return {
    symbol: inst.symbol,
    slug: inst.slug,
    name: inst.name,
    shortName: inst.shortName,
    badge: inst.badge,
    category: inst.category,
    exchange: inst.exchange,
    currency: inst.currency,
    decimals: inst.decimals,
    color: inst.color,
    price,
    prevClose,
    change,
    changePct,
    high24h,
    low24h,
    volume24h: inst.baseVolume * Math.max(0.35, volumeWave),
    marketCap: inst.marketCap,
    sparkline,
    updatedAt: Math.floor(ts / TICK_MS) * TICK_MS,
  };
}

export function getQuote(symbol: string, now = Date.now()): Quote {
  const inst = getInstrument(symbol);
  if (!inst) throw new Error(`Unknown instrument: ${symbol}`);
  return quoteAt(inst, now);
}

export function getQuotes(now = Date.now()): Quote[] {
  return INSTRUMENTS.map((inst) => quoteAt(inst, now));
}

export function getHistory(inst: Instrument, range: RangeKey, now = Date.now()): HistoryPoint[] {
  const config = RANGE_CONFIG[range];
  const points: HistoryPoint[] = [];
  for (let i = config.points - 1; i >= 0; i -= 1) {
    const t = now - i * config.stepMs;
    points.push({ t, price: priceAt(inst, t) });
  }
  return points;
}

export function isRangeKey(value: string | null): value is RangeKey {
  return value !== null && value in RANGE_CONFIG;
}

/** Quote price formatted with the right decimals (FX shows raw pips). */
export function quotePrice(value: number, quote: Pick<Quote, "decimals" | "category">): string {
  const raw = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: quote.decimals,
    maximumFractionDigits: quote.decimals,
  }).format(value);
  return quote.category === "Forex" ? raw : `$${raw}`;
}

// ---------------- Legacy helpers used by marketing widgets ----------------

export const COINS = INSTRUMENTS.filter((i) => i.category === "Crypto").map((i) => ({
  symbol: i.symbol.replace("/USD", ""),
  name: i.shortName,
  price: i.basePrice,
  change: 0,
}));

export type TradeRow = {
  id: string;
  pair: string;
  side: "BUY" | "SELL";
  bot: string;
  amount: number;
  pnl: number;
  time: string;
};

const BOT_NAMES = ["Vornex Nova", "Vornex Pulse", "Vornex Apex"];

export function makeTrades(count = 8, seed = 7): TradeRow[] {
  const rows: TradeRow[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const symbols = ["BTC/USDT", "ETH/USDT", "NVDA", "XAU/USD", "EUR/USD", "SOL/USDT", "SPY", "ES=F"];
  for (let i = 0; i < count; i++) {
    const pair = symbols[Math.floor(rand() * symbols.length)];
    const side = rand() > 0.42 ? "BUY" : "SELL";
    const amount = 500 + Math.floor(rand() * 9500);
    const pnl = (rand() * 6.2 - 0.6) * (amount / 1000);
    const mins = i * 7 + Math.floor(rand() * 5);
    rows.push({
      id: `VX-${String(91842 - i * 13)}`,
      pair,
      side,
      bot: BOT_NAMES[Math.floor(rand() * BOT_NAMES.length)],
      amount,
      pnl: Math.round(pnl * 100) / 100,
      time: mins < 1 ? "just now" : `${mins}m ago`,
    });
  }
  return rows;
}

/** Deterministic pseudo-random series for illustrative charts. */
export function makeSeries(points: number, seed = 42, trend = 0.18): { day: string; value: number }[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const out: { day: string; value: number }[] = [];
  let value = 100;
  for (let i = points - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    value = value * (1 + (rand() - 0.35) * 0.06 + trend / 100);
    out.push({
      day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Math.max(10, Math.round(value * 100) / 100),
    });
  }
  return out;
}

export const DEPOSIT_METHODS = [
  { id: "USDT_TRC20", label: "USDT — TRC20", network: "Tron", address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE", icon: "₮" },
  { id: "USDT_ERC20", label: "USDT — ERC20", network: "Ethereum", address: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72", icon: "₮" },
  { id: "BTC", label: "Bitcoin", network: "Bitcoin", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", icon: "₿" },
  { id: "ETH", label: "Ethereum", network: "Ethereum", address: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72", icon: "Ξ" },
  { id: "USDC_ERC20", label: "USDC — ERC20", network: "Ethereum", address: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72", icon: "$" },
] as const;

export function methodLabel(id: string): string {
  return DEPOSIT_METHODS.find((m) => m.id === id)?.label ?? id;
}

export function methodAddress(id: string): string {
  return DEPOSIT_METHODS.find((m) => m.id === id)?.address ?? "0x8Ba1f109551bD432803012645Ac136ddd64DBA72";
}
