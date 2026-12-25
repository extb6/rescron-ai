import type { PortfolioTradeView } from "./portfolio";

/** Client-safe trade snapshot — deliberately omits the hidden target return. */
export type LiveTrade = {
  id: number;
  trade_type: string;
  symbol: string;
  side: string;
  amount: number;
  duration_minutes: number;
  opened_at: string;
  ends_at: string;
  paused_at: string | null;
  status: string;
  progress: number;
  liveProfit: number;
  livePayout: number;
  fee_pct: number;
  entry_price: number;
  price: number;
  admin_note?: string;
};

export function toLiveTrade(t: PortfolioTradeView): LiveTrade {
  return {
    id: t.id,
    trade_type: t.trade_type,
    symbol: t.symbol,
    side: t.side,
    amount: t.amount,
    duration_minutes: t.duration_minutes,
    opened_at: t.opened_at,
    ends_at: t.ends_at,
    paused_at: t.paused_at,
    status: t.status,
    progress: t.progress,
    liveProfit: t.liveProfit,
    livePayout: t.livePayout,
    fee_pct: t.fee_pct,
    entry_price: t.entry_price,
    price: t.price,
    admin_note: t.admin_note,
  };
}

export function toHistoryRow(t: PortfolioTradeView) {
  return {
    id: t.id,
    trade_type: t.trade_type,
    symbol: t.symbol,
    side: t.side,
    amount: t.amount,
    duration_minutes: t.duration_minutes,
    opened_at: t.opened_at,
    closed_at: t.closed_at,
    status: t.status,
    entry_price: t.entry_price,
    exit_price: t.exit_price,
    profit: t.profit,
    fee: t.fee,
    payout: t.payout,
    admin_note: t.admin_note,
  };
}
