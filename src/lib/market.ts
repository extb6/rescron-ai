export const COINS = [
  { symbol: "BTC", name: "Bitcoin", price: 97432.18, change: 2.41 },
  { symbol: "ETH", name: "Ethereum", price: 3618.42, change: 1.87 },
  { symbol: "SOL", name: "Solana", price: 214.73, change: 4.62 },
  { symbol: "BNB", name: "BNB", price: 712.35, change: -0.74 },
  { symbol: "XRP", name: "XRP", price: 2.41, change: 3.18 },
  { symbol: "ARB", name: "Arbitrum", price: 0.92, change: -1.12 },
  { symbol: "LINK", name: "Chainlink", price: 24.18, change: 2.95 },
  { symbol: "AVAX", name: "Avalanche", price: 41.62, change: 1.34 },
  { symbol: "DOGE", name: "Dogecoin", price: 0.38, change: 5.02 },
  { symbol: "OP", name: "Optimism", price: 2.14, change: -0.58 },
];

export type TradeRow = {
  id: string;
  pair: string;
  side: "BUY" | "SELL";
  bot: string;
  amount: number;
  pnl: number;
  time: string;
};

const BOT_NAMES = ["Rescron Nova", "Rescron Pulse", "Rescron Apex"];

export function makeTrades(count = 8, seed = 7): TradeRow[] {
  const rows: TradeRow[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < count; i++) {
    const coin = COINS[Math.floor(rand() * COINS.length)];
    const side = rand() > 0.42 ? "BUY" : "SELL";
    const amount = 500 + Math.floor(rand() * 9500);
    const pnl = (rand() * 6.2 - 0.6) * (amount / 1000);
    const mins = i * 7 + Math.floor(rand() * 5);
    rows.push({
      id: `RC-${String(91842 - i * 13)}`,
      pair: `${coin.symbol}/USDT`,
      side,
      bot: BOT_NAMES[Math.floor(rand() * BOT_NAMES.length)],
      amount,
      pnl: Math.round(pnl * 100) / 100,
      time: mins < 1 ? "just now" : `${mins}m ago`,
    });
  }
  return rows;
}

/** Deterministic pseudo-random series for charts. */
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
