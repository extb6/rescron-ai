import { sql, withTransaction } from "./db";
import { getSettings } from "./settings";
import { markPrice } from "./trade";
import { notifyUser } from "./notify";
import { money } from "./format";

export type TradeTypeId = "forex" | "margin" | "futures";

export type PortfolioTypeMeta = {
  id: TradeTypeId;
  name: string;
  short: string;
  tagline: string;
  description: string;
  categories: string[] | null;
  accent: string;
  minSetting: string;
  enabledSetting: string;
  leverageSetting: string;
};

export const PORTFOLIO_TYPES: PortfolioTypeMeta[] = [
  {
    id: "forex",
    name: "Forex Trading",
    short: "Trade the world's major currency pairs with pip-level pricing and up to 30× leverage.",
    tagline: "The world's most liquid market.",
    description:
      "Forex Trading is built for currency pairs. Choose a pair, set your stake and leverage, and pick a trade duration. The terminal monitors the market for the life of the trade and settles automatically when the timer ends.",
    categories: ["Forex"],
    accent: "#2dd4a7",
    minSetting: "portfolio_forex_min",
    enabledSetting: "portfolio_forex_enabled",
    leverageSetting: "portfolio_forex_leverage",
  },
  {
    id: "margin",
    name: "Margin Trading",
    short: "Use leverage across stocks, ETFs, crypto and commodities from one margin account.",
    tagline: "More exposure per dollar.",
    description:
      "Margin Trading lets you take long or short exposure across every listed market using leveraged margin. Pick any instrument, choose direction, leverage and duration, and let the trade run to settlement.",
    categories: null,
    accent: "#ff6b7a",
    minSetting: "portfolio_margin_min",
    enabledSetting: "portfolio_margin_enabled",
    leverageSetting: "portfolio_margin_leverage",
  },
  {
    id: "futures",
    name: "Futures Trading",
    short: "Leveraged contracts on indices, energy, metals and rates with defined durations.",
    tagline: "Trade the contract, not the asset.",
    description:
      "Futures Trading focuses on contract markets such as equity indices, crude oil, gold and treasury futures. Choose a contract, direction and duration, and the terminal manages the position through to cash settlement.",
    categories: ["Futures"],
    accent: "#f472b6",
    minSetting: "portfolio_futures_min",
    enabledSetting: "portfolio_futures_enabled",
    leverageSetting: "portfolio_futures_leverage",
  },
];

export const PORTFOLIO_TYPE_BY_ID = new Map(PORTFOLIO_TYPES.map((t) => [t.id, t]));

export const DURATION_OPTIONS: { minutes: number; label: string }[] = [
  { minutes: 5, label: "5 minutes" },
  { minutes: 15, label: "15 minutes" },
  { minutes: 30, label: "30 minutes" },
  { minutes: 60, label: "1 hour" },
  { minutes: 120, label: "2 hours" },
  { minutes: 1440, label: "1 day" },
  { minutes: 4320, label: "3 days" },
  { minutes: 10080, label: "7 days" },
];

export function durationLabel(minutes: number): string {
  return DURATION_OPTIONS.find((d) => d.minutes === minutes)?.label ?? `${minutes} minutes`;
}

export type PortfolioSettings = {
  feePct: number;
  minStake: number;
  maxStake: number;
  durations: number[];
  types: Record<TradeTypeId, { enabled: boolean; minAccount: number; maxLeverage: number }>;
};

export async function getPortfolioSettings(): Promise<PortfolioSettings> {
  const s = await getSettings();
  const num = (k: string, fallback: number) => {
    const n = Number(s[k]);
    return Number.isFinite(n) ? n : fallback;
  };
  const durations = (s.portfolio_durations || "5,15,30,60,120,1440,4320,10080")
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isFinite(v) && v > 0);
  const types = {} as PortfolioSettings["types"];
  for (const t of PORTFOLIO_TYPES) {
    types[t.id] = {
      enabled: s[t.enabledSetting] !== "false",
      minAccount: num(t.minSetting, 100),
      maxLeverage: num(t.leverageSetting, 20),
    };
  }
  return {
    feePct: num("portfolio_fee_pct", 2),
    minStake: num("portfolio_min_stake", 50),
    maxStake: num("portfolio_max_stake", 50000),
    durations: durations.length ? durations : DURATION_OPTIONS.map((d) => d.minutes),
    types,
  };
}

export type PortfolioTradeRow = {
  id: number;
  user_id: number;
  trade_type: TradeTypeId;
  symbol: string;
  side: "long" | "short";
  amount: number;
  duration_minutes: number;
  entry_price: number;
  target_pct: number;
  fee_pct: number;
  opened_at: string;
  ends_at: string;
  paused_at: string | null;
  paused_ms: string | number;
  status: string;
  closed_at: string | null;
  exit_price: number | null;
  profit: number;
  fee: number;
  payout: number;
  admin_note?: string;
  created_at: string;
  user_name?: string;
  user_email?: string;
};

export type PortfolioTradeView = PortfolioTradeRow & {
  progress: number;
  liveProfit: number;
  livePayout: number;
  remainingMs: number;
  price: number;
  isPaused: boolean;
};

const SELECT_COLS = `id, user_id, trade_type, symbol, side, amount::float8 AS amount, duration_minutes,
  entry_price::float8 AS entry_price, target_pct::float8 AS target_pct, fee_pct::float8 AS fee_pct,
  opened_at, ends_at, paused_at, paused_ms, status, closed_at, exit_price::float8 AS exit_price,
  profit::float8 AS profit, fee::float8 AS fee, payout::float8 AS payout, admin_note, created_at`;

export function decorateTrade(row: PortfolioTradeRow, now = Date.now()): PortfolioTradeView {
  const opened = new Date(row.opened_at).getTime();
  const ends = new Date(row.ends_at).getTime();
  const pausedAt = row.paused_at ? new Date(row.paused_at).getTime() : null;
  const ref = pausedAt ?? now;
  const total = Math.max(1, ends - opened);
  const elapsed = Math.max(0, Math.min(ref - opened, total));
  const progress = row.status === "completed" || row.status === "ended" ? 1 : elapsed / total;
  const price = row.status === "active" || row.status === "suspended" ? markPrice(row.symbol) || row.entry_price : Number(row.exit_price ?? row.entry_price);
  const delta = row.entry_price > 0 ? (price - row.entry_price) / row.entry_price : 0;
  const factor = 1 + Math.max(-0.15, Math.min(0.15, delta * 2));
  const targetProfit = (row.amount * row.target_pct) / 100;
  const settled = row.status === "completed" || row.status === "ended";
  const liveProfit = settled ? row.profit : Math.max(0, targetProfit * progress * factor);
  const fee = settled ? row.fee : (row.amount * row.fee_pct) / 100;
  const livePayout = settled ? row.payout : Math.max(0, row.amount + liveProfit - fee);
  return {
    ...row,
    progress: Math.max(0, Math.min(1, progress)),
    liveProfit,
    livePayout,
    remainingMs: Math.max(0, ends - ref),
    price,
    isPaused: row.status === "suspended",
  };
}

export async function getUserPortfolioTrades(userId: number, status: "active" | "history" | "all" = "all"): Promise<PortfolioTradeView[]> {
  const where =
    status === "active" ? "user_id = $1 AND status IN ('active','suspended')" :
    status === "history" ? "user_id = $1 AND status NOT IN ('active','suspended')" :
    "user_id = $1";
  const res = await sql<PortfolioTradeRow>(
    `SELECT ${SELECT_COLS} FROM portfolio_trades WHERE ${where} ORDER BY (status IN ('active','suspended')) DESC, opened_at DESC LIMIT 200`,
    [userId],
  );
  return res.rows.map((r) => decorateTrade(r));
}

export async function getAllPortfolioTrades(limit = 200): Promise<PortfolioTradeView[]> {
  const res = await sql<PortfolioTradeRow>(
    `SELECT t.id, t.user_id, t.trade_type, t.symbol, t.side, t.amount::float8 AS amount, t.duration_minutes,
            t.entry_price::float8 AS entry_price, t.target_pct::float8 AS target_pct, t.fee_pct::float8 AS fee_pct,
            t.opened_at, t.ends_at, t.paused_at, t.paused_ms, t.status, t.closed_at,
            t.exit_price::float8 AS exit_price, t.profit::float8 AS profit, t.fee::float8 AS fee,
            t.payout::float8 AS payout, t.admin_note, t.created_at, u.name AS user_name, u.email AS user_email
     FROM portfolio_trades t JOIN users u ON u.id = t.user_id
     ORDER BY (t.status IN ('active','suspended')) DESC, t.opened_at DESC LIMIT $1`,
    [limit],
  );
  return res.rows.map((r) => decorateTrade(r));
}

export async function getUserTradeAccounts(userId: number): Promise<{ trade_type: TradeTypeId; status: string }[]> {
  const res = await sql<{ trade_type: TradeTypeId; status: string }>(
    "SELECT trade_type, status FROM trade_accounts WHERE user_id = $1",
    [userId],
  );
  return res.rows;
}

export async function activateTradeAccount(userId: number, tradeType: TradeTypeId): Promise<{ ok: boolean; error?: string }> {
  const meta = PORTFOLIO_TYPE_BY_ID.get(tradeType);
  if (!meta) return { ok: false, error: "Unknown trade type." };
  const settings = await getPortfolioSettings();
  const cfg = settings.types[tradeType];
  if (!cfg.enabled) return { ok: false, error: `${meta.name} accounts are temporarily unavailable.` };
  const res = await sql<{ balance: string }>("SELECT balance::text FROM users WHERE id = $1", [userId]);
  const balance = Number(res.rows[0]?.balance ?? 0);
  if (balance < cfg.minAccount) {
    return { ok: false, error: `Fund your account with at least $${cfg.minAccount.toFixed(2)} to activate ${meta.name}.` };
  }
  await sql(
    `INSERT INTO trade_accounts (user_id, trade_type, status) VALUES ($1,$2,'active')
     ON CONFLICT (user_id, trade_type) DO UPDATE SET status = 'active', updated_at = NOW()`,
    [userId, tradeType],
  );
  await notifyUser(userId, {
    kind: "trade",
    title: `${meta.name} account activated`,
    body: `Your ${meta.name} account is ready. Open the terminal to place your first trade.`,
    link: `/app/portfolio/${tradeType}`,
    email: {
      event: "trade_account",
      headline: `${meta.name} account is live.`,
      details: [
        { label: "Account", value: meta.name },
        { label: "Minimum balance", value: money(cfg.minAccount) },
        { label: "Settlement", value: "Automatic at end of duration" },
      ],
    },
  });
  return { ok: true };
}

export async function openPortfolioTrade(
  userId: number,
  input: { tradeType: TradeTypeId; symbol: string; side: "long" | "short"; amount: number; durationMinutes: number },
): Promise<{ ok: boolean; error?: string; id?: number }> {
  const meta = PORTFOLIO_TYPE_BY_ID.get(input.tradeType);
  if (!meta) return { ok: false, error: "Unknown trade type." };
  const settings = await getPortfolioSettings();
  const cfg = settings.types[input.tradeType];
  if (!cfg.enabled) return { ok: false, error: `${meta.name} is temporarily disabled.` };
  if (!settings.durations.includes(input.durationMinutes)) return { ok: false, error: "Choose a valid trade duration." };
  if (!Number.isFinite(input.amount) || input.amount < settings.minStake) {
    return { ok: false, error: `Minimum trade amount is $${settings.minStake}.` };
  }
  if (input.amount > settings.maxStake) return { ok: false, error: `Maximum trade amount is $${settings.maxStake}.` };
  if (input.side !== "long" && input.side !== "short") return { ok: false, error: "Choose a direction." };

  const account = await sql<{ status: string }>(
    "SELECT status FROM trade_accounts WHERE user_id = $1 AND trade_type = $2",
    [userId, input.tradeType],
  );
  if (!account.rows[0] || account.rows[0].status !== "active") {
    return { ok: false, error: `Activate your ${meta.name} account first.` };
  }
  const blocked = await sql<{ trading_blocked: boolean }>("SELECT trading_blocked FROM users WHERE id = $1", [userId]);
  if (blocked.rows[0]?.trading_blocked) return { ok: false, error: "Trading is currently restricted on your account. Contact support." };

  const price = markPrice(input.symbol);
  if (!price || price <= 0) return { ok: false, error: "No live price for this market." };

  // Hidden target return: random between 2% and 5% — never displayed to the trader.
  const targetPct = Math.round((2 + Math.random() * 3) * 100) / 100;

  try {
    const id = await withTransaction(async (client) => {
      const balRes = await client.query<{ balance: string }>("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [userId]);
      const balance = Number(balRes.rows[0]?.balance ?? 0);
      if (balance < input.amount) throw new Error("Insufficient balance for this trade.");
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [input.amount.toFixed(2), userId]);
      const inserted = await client.query<{ id: number }>(
        `INSERT INTO portfolio_trades
           (user_id, trade_type, symbol, side, amount, duration_minutes, entry_price, target_pct, fee_pct, ends_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, NOW() + ($6::int * INTERVAL '1 minute'))
         RETURNING id`,
        [
          userId,
          input.tradeType,
          input.symbol,
          input.side,
          input.amount.toFixed(2),
          input.durationMinutes,
          price.toFixed(8),
          targetPct.toFixed(2),
          settings.feePct.toFixed(2),
        ],
      );
      await client.query(
        "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'debit',$2,$3)",
        [userId, input.amount.toFixed(2), `${meta.name} trade opened — ${input.symbol} · ${durationLabel(input.durationMinutes)}`],
      );
      return inserted.rows[0].id;
    });
    await notifyUser(userId, {
      kind: "trade",
      title: `${meta.name} trade started`,
      body: `${input.side.toUpperCase()} ${input.symbol} · $${input.amount.toFixed(2)} for ${durationLabel(input.durationMinutes)}. Settlement is automatic.`,
      link: `/app/portfolio/${input.tradeType}`,
      email: {
        event: "portfolio_trade",
        headline: `${meta.name} trade is live.`,
        details: [
          { label: "Market", value: input.symbol },
          { label: "Direction", value: input.side.toUpperCase() },
          { label: "Amount", value: money(input.amount) },
          { label: "Duration", value: durationLabel(input.durationMinutes) },
          { label: "Account", value: meta.name },
        ],
      },
    });
    return { ok: true, id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not open the trade." };
  }
}

async function settleRow(
  client: import("pg").PoolClient,
  row: PortfolioTradeRow,
  mode: "auto" | "admin_end",
  adminNote = "",
): Promise<{ userId: number; payout: number; profit: number; fee: number; symbol: string; tradeType: string }> {
  const now = Date.now();
  const opened = new Date(row.opened_at).getTime();
  const ends = new Date(row.ends_at).getTime();
  const pausedAt = row.paused_at ? new Date(row.paused_at).getTime() : null;
  const ref = pausedAt ?? now;
  const progress = mode === "auto" ? 1 : Math.max(0, Math.min(1, (ref - opened) / Math.max(1, ends - opened)));
  const profit = Math.round(row.amount * (row.target_pct / 100) * progress * 100) / 100;
  const fee = Math.round(row.amount * (row.fee_pct / 100) * 100) / 100;
  const payout = Math.max(0, Math.round((row.amount + profit - fee) * 100) / 100);
  const price = markPrice(row.symbol) || row.entry_price;
  await client.query(
    `UPDATE portfolio_trades
     SET status = $1, closed_at = NOW(), exit_price = $2, profit = $3, fee = $4, payout = $5, admin_note = $6
     WHERE id = $7`,
    [mode === "auto" ? "completed" : "ended", price.toFixed(8), profit.toFixed(2), fee.toFixed(2), payout.toFixed(2), adminNote, row.id],
  );
  await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [payout.toFixed(2), row.user_id]);
  await client.query(
    "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
    [row.user_id, payout.toFixed(2), `${PORTFOLIO_TYPE_BY_ID.get(row.trade_type)?.name ?? "Trade"} settled — ${row.symbol} · profit $${profit.toFixed(2)} · fee $${fee.toFixed(2)}`],
  );
  return { userId: row.user_id, payout, profit, fee, symbol: row.symbol, tradeType: row.trade_type };
}

/** Settle all active portfolio trades whose timer has expired. */
export async function settleDueTrades(userId?: number): Promise<number> {
  const res = await sql<{ id: number }>(
    `SELECT id FROM portfolio_trades
     WHERE status = 'active' AND paused_at IS NULL AND ends_at <= NOW() ${userId ? "AND user_id = $1" : ""}
     LIMIT 100`,
    userId ? [userId] : [],
  );
  let settled = 0;
  for (const row of res.rows) {
    const result = await withTransaction(async (client) => {
      const locked = await client.query<PortfolioTradeRow>(
        `SELECT ${SELECT_COLS} FROM portfolio_trades WHERE id = $1 FOR UPDATE`,
        [row.id],
      );
      const trade = locked.rows[0];
      if (!trade || trade.status !== "active") return null;
      return settleRow(client, trade, "auto");
    });
    if (result) {
      settled += 1;
      const meta = PORTFOLIO_TYPE_BY_ID.get(result.tradeType as TradeTypeId);
      await notifyUser(result.userId, {
        kind: "trade",
        title: `${meta?.name ?? "Trade"} settled`,
        body: `${result.symbol} closed with a profit of $${result.profit.toFixed(2)}. $${result.payout.toFixed(2)} has been credited to your balance.`,
        link: "/app/portfolio/history",
        email: {
          event: "portfolio_settled",
          headline: `${result.symbol} trade settled.`,
          details: [
            { label: "Market", value: result.symbol },
            { label: "Account", value: meta?.name ?? "Trade portfolio" },
            { label: "Profit", value: money(result.profit) },
            { label: "Fee", value: money(result.fee) },
            { label: "Payout credited", value: money(result.payout) },
          ],
        },
      }).catch(() => {});
    }
  }
  return settled;
}

export async function adminSuspendTrade(id: number, note = ""): Promise<{ ok: boolean; error?: string }> {
  const res = await sql<{ user_id: number; symbol: string; trade_type: string }>(
    `UPDATE portfolio_trades SET status = 'suspended', paused_at = NOW(), admin_note = $2
     WHERE id = $1 AND status = 'active' RETURNING user_id, symbol, trade_type`,
    [id, note],
  );
  if (!res.rows[0]) return { ok: false, error: "Only active trades can be suspended." };
  await notifyUser(res.rows[0].user_id, {
    kind: "trade",
    title: "Trade suspended",
    body: `${res.rows[0].symbol} trade has been temporarily suspended. Profit accumulation is paused until it is reactivated.`,
    link: `/app/portfolio/${res.rows[0].trade_type}`,
    email: {
      event: "trade_suspended",
      headline: `${res.rows[0].symbol} trade paused.`,
      message: note || undefined,
      details: [
        { label: "Market", value: res.rows[0].symbol },
        { label: "Status", value: "Suspended — profit paused" },
      ],
    },
  }).catch(() => {});
  return { ok: true };
}

export async function adminReactivateTrade(id: number): Promise<{ ok: boolean; error?: string }> {
  const res = await sql<{ user_id: number; symbol: string; trade_type: string }>(
    `UPDATE portfolio_trades
     SET ends_at = ends_at + (NOW() - paused_at),
         paused_ms = paused_ms + GREATEST(0, EXTRACT(EPOCH FROM (NOW() - paused_at)) * 1000)::bigint,
         paused_at = NULL, status = 'active'
     WHERE id = $1 AND status = 'suspended' RETURNING user_id, symbol, trade_type`,
    [id],
  );
  if (!res.rows[0]) return { ok: false, error: "Only suspended trades can be reactivated." };
  await notifyUser(res.rows[0].user_id, {
    kind: "trade",
    title: "Trade reactivated",
    body: `${res.rows[0].symbol} trade is active again and continues earning until its new end time.`,
    link: `/app/portfolio/${res.rows[0].trade_type}`,
    email: {
      event: "trade_reactivated",
      headline: `${res.rows[0].symbol} trade resumed.`,
      details: [
        { label: "Market", value: res.rows[0].symbol },
        { label: "Status", value: "Active — profit accumulating" },
      ],
    },
  }).catch(() => {});
  return { ok: true };
}

export async function adminEndTrade(id: number, note = ""): Promise<{ ok: boolean; error?: string }> {
  const result = await withTransaction(async (client) => {
    const locked = await client.query<PortfolioTradeRow>(`SELECT ${SELECT_COLS} FROM portfolio_trades WHERE id = $1 FOR UPDATE`, [id]);
    const trade = locked.rows[0];
    if (!trade || !["active", "suspended"].includes(trade.status)) return null;
    return settleRow(client, trade, "admin_end", note);
  });
  if (!result) return { ok: false, error: "Trade is already closed." };
  const meta = PORTFOLIO_TYPE_BY_ID.get(result.tradeType as TradeTypeId);
  await notifyUser(result.userId, {
    kind: "trade",
    title: `${meta?.name ?? "Trade"} ended by the desk`,
    body: `${result.symbol} was closed early. $${result.payout.toFixed(2)} has been credited to your balance.${note ? ` Note: ${note}` : ""}`,
    link: "/app/portfolio/history",
    email: {
      event: "portfolio_settled",
      headline: `${result.symbol} trade closed by the desk.`,
      message: note || undefined,
      details: [
        { label: "Market", value: result.symbol },
        { label: "Profit", value: money(result.profit) },
        { label: "Fee", value: money(result.fee) },
        { label: "Payout credited", value: money(result.payout) },
      ],
    },
  }).catch(() => {});
  return { ok: true };
}

export async function setUserTradingBlocked(userId: number, blocked: boolean): Promise<void> {
  await sql("UPDATE users SET trading_blocked = $1 WHERE id = $2", [blocked, userId]);
}
