import { getInstrument } from "./instruments";
import { getQuote, priceAt } from "./market";
import { sql, withTransaction } from "./db";

export const FEE_RATE = 0.0005; // 0.05% of notional per side
export const MIN_MARGIN = 10;

export interface PositionRow {
  id: number;
  user_id: number;
  symbol: string;
  name: string;
  category: string;
  side: "long" | "short";
  product: string;
  leverage: number;
  qty: number;
  entry_price: number;
  margin: number;
  fee: number;
  status: "open" | "closed" | "liquidated";
  close_price: number | null;
  realized_pnl: number | null;
  opened_at: string;
  closed_at: string | null;
  user_email?: string;
  user_name?: string;
}

export interface PositionView extends PositionRow {
  price: number;
  value: number;
  unrealized_pnl: number;
  unrealized_pct: number;
  liquidation_price: number;
  distance_pct: number;
  decimals: number;
}

export function liquidationPrice(entry: number, side: "long" | "short", leverage: number): number {
  const move = 1 / Math.max(1, leverage);
  return side === "long" ? entry * (1 - move) : entry * (1 + move);
}

export function markPrice(symbol: string, now = Date.now()): number {
  const inst = getInstrument(symbol);
  if (!inst) return 0;
  try {
    return getQuote(symbol, now).price;
  } catch {
    return priceAt(inst, now);
  }
}

export function pnlFor(side: "long" | "short", entry: number, price: number, qty: number): number {
  return (price - entry) * qty * (side === "long" ? 1 : -1);
}

export function decoratePosition(row: PositionRow, now = Date.now()): PositionView {
  const inst = getInstrument(row.symbol);
  const price = row.status === "open" ? markPrice(row.symbol, now) : Number(row.close_price ?? row.entry_price);
  const pnl = row.status === "open" ? pnlFor(row.side, row.entry_price, price, row.qty) : Number(row.realized_pnl ?? 0);
  const margin = Number(row.margin);
  const liq = liquidationPrice(row.entry_price, row.side, row.leverage);
  return {
    ...row,
    price,
    value: price * row.qty,
    unrealized_pnl: pnl,
    unrealized_pct: margin > 0 ? (pnl / margin) * 100 : 0,
    liquidation_price: liq,
    distance_pct: price > 0 ? ((price - liq) / price) * 100 * (row.side === "long" ? 1 : -1) : 0,
    decimals: inst?.decimals ?? 2,
  };
}

export async function getUserPositions(userId: number, status: "open" | "closed" | "all" = "all"): Promise<PositionView[]> {
  const where = status === "all" ? "user_id = $1" : "user_id = $1 AND status = $2";
  const params = status === "all" ? [userId] : [userId, status];
  const res = await sql<PositionRow>(
    `SELECT id, user_id, symbol, name, category, side, product, leverage::float8 AS leverage,
            qty::float8 AS qty, entry_price::float8 AS entry_price, margin::float8 AS margin,
            fee::float8 AS fee, status, close_price::float8 AS close_price,
            realized_pnl::float8 AS realized_pnl, opened_at, closed_at
     FROM positions WHERE ${where}
     ORDER BY (status = 'open') DESC, opened_at DESC`,
    params,
  );
  return res.rows.map((row) => decoratePosition(row));
}

export async function getPositionsByUser(userId: number, status: "open" | "closed" | "all" = "all") {
  return getUserPositions(userId, status);
}

export async function getAllOpenPositions(): Promise<PositionView[]> {
  const res = await sql<PositionRow>(
    `SELECT p.id, p.user_id, p.symbol, p.name, p.category, p.side, p.product,
            p.leverage::float8 AS leverage, p.qty::float8 AS qty, p.entry_price::float8 AS entry_price,
            p.margin::float8 AS margin, p.fee::float8 AS fee, p.status,
            p.close_price::float8 AS close_price, p.realized_pnl::float8 AS realized_pnl,
            p.opened_at, p.closed_at, u.email AS user_email, u.name AS user_name
     FROM positions p JOIN users u ON u.id = p.user_id
     WHERE p.status = 'open' ORDER BY p.opened_at DESC LIMIT 200`,
  );
  return res.rows.map((row) => decoratePosition(row));
}

/**
 * Closes a position at the current simulated mark, returns margin + P&L to the
 * user's balance and records the transaction. Safe to call from user or admin.
 */
export async function closePosition(
  positionId: number,
  opts: { userId?: number } = {},
): Promise<{ ok: boolean; error?: string; pnl?: number; payout?: number }> {
  try {
    const result = await withTransaction(async (client) => {
      const res = await client.query<PositionRow>(
        `SELECT id, user_id, symbol, name, category, side, product, leverage::float8 AS leverage,
                qty::float8 AS qty, entry_price::float8 AS entry_price, margin::float8 AS margin,
                fee::float8 AS fee, status
         FROM positions WHERE id = $1 FOR UPDATE`,
        [positionId],
      );
      const pos = res.rows[0];
      if (!pos) throw new Error("Position not found.");
      if (opts.userId && pos.user_id !== opts.userId) throw new Error("Position not found.");
      if (pos.status !== "open") throw new Error("Position is already closed.");

      const price = markPrice(pos.symbol);
      const pnl = pnlFor(pos.side, pos.entry_price, price, pos.qty);
      const payout = Math.max(0, pos.margin + pnl);
      const realized = payout - pos.margin;
      const liquidated = pos.margin + pnl <= 0;

      await client.query(
        `UPDATE positions SET status = $1, close_price = $2, realized_pnl = $3, closed_at = NOW() WHERE id = $4`,
        [liquidated ? "liquidated" : "closed", price.toFixed(8), realized.toFixed(2), pos.id],
      );
      await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [payout.toFixed(2), pos.user_id]);
      if (payout > 0) {
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description)
           VALUES ($1,'credit',$2,$3)`,
          [
            pos.user_id,
            payout.toFixed(2),
            `${liquidated ? "Liquidation" : "Close"} ${pos.side.toUpperCase()} ${pos.symbol} · P&L ${realized >= 0 ? "+" : "−"}$${Math.abs(realized).toFixed(2)}`,
          ],
        );
      } else {
        await client.query(
          `INSERT INTO transactions (user_id, type, amount, description)
           VALUES ($1,'debit',0,$2)`,
          [pos.user_id, `Liquidation ${pos.side.toUpperCase()} ${pos.symbol} · margin lost`],
        );
      }
      return { pnl: realized, payout, liquidated, userId: pos.user_id, symbol: pos.symbol, side: pos.side };
    });
    const { notifyUser } = await import("./notify");
    await notifyUser(result.userId, {
      kind: "trade",
      title: result.liquidated ? `${result.symbol} position liquidated` : `${result.symbol} position closed`,
      body: `${result.side.toUpperCase()} closed at ${result.pnl >= 0 ? "+" : "-"}$${Math.abs(result.pnl).toFixed(2)} P&L. $${result.payout.toFixed(2)} returned to your balance.`,
      link: "/app/trade",
      email: {
        event: "position_closed",
        headline: result.liquidated ? `${result.symbol} position liquidated.` : `${result.symbol} position closed.`,
        details: [
          { label: "Market", value: result.symbol },
          { label: "Direction", value: result.side.toUpperCase() },
          { label: "Result", value: `${result.pnl >= 0 ? "+" : "-"}$${Math.abs(result.pnl).toFixed(2)} P&L` },
          { label: "Returned to balance", value: `$${result.payout.toFixed(2)}` },
          { label: "Status", value: result.liquidated ? "Liquidated" : "Closed" },
        ],
      },
    });
    return { ok: true, pnl: result.pnl, payout: result.payout };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not close position." };
  }
}
