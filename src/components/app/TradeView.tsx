import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getQuotes } from "@/lib/market";
import { getInstrument } from "@/lib/instruments";
import { getActiveSymbols } from "@/lib/quotes";
import { getSettings, numSetting } from "@/lib/settings";
import { decoratePosition, type PositionRow } from "@/lib/trade";
import { maxLeverageFor, productForCategory } from "@/lib/products";
import { TradeTerminal, type TerminalPosition, type TerminalQuote } from "@/components/app/TradeTerminal";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";

export const dynamic = "force-dynamic";

type RawPosition = Omit<PositionRow, "user_email" | "user_name">;

export async function TradeView({ initialSymbol, initialCategory }: { initialSymbol?: string; initialCategory?: string }) {
  const user = await requireUser();

  const [openRes, histRes, settings, active] = await Promise.all([
    sql<RawPosition>(
      `SELECT id, user_id, symbol, name, category, side, product, leverage::float8 AS leverage,
              qty::float8 AS qty, entry_price::float8 AS entry_price, margin::float8 AS margin,
              fee::float8 AS fee, status, close_price::float8 AS close_price,
              realized_pnl::float8 AS realized_pnl, opened_at, closed_at
       FROM positions WHERE user_id = $1 AND status = 'open' ORDER BY opened_at DESC`,
      [user.id],
    ),
    sql<RawPosition>(
      `SELECT id, user_id, symbol, name, category, side, product, leverage::float8 AS leverage,
              qty::float8 AS qty, entry_price::float8 AS entry_price, margin::float8 AS margin,
              fee::float8 AS fee, status, close_price::float8 AS close_price,
              realized_pnl::float8 AS realized_pnl, opened_at, closed_at
       FROM positions WHERE user_id = $1 AND status <> 'open' ORDER BY closed_at DESC NULLS LAST LIMIT 40`,
      [user.id],
    ),
    getSettings(),
    getActiveSymbols(),
  ]);

  const toTerminal = (row: RawPosition): TerminalPosition => {
    const view = decoratePosition(row as PositionRow);
    return {
      id: view.id,
      symbol: view.symbol,
      name: view.name,
      category: view.category,
      side: view.side,
      product: view.product,
      leverage: Number(view.leverage),
      qty: Number(view.qty),
      entry_price: Number(view.entry_price),
      margin: Number(view.margin),
      fee: Number(view.fee),
      price: Number(view.price),
      unrealized_pnl: Number(view.unrealized_pnl),
      liquidation_price: Number(view.liquidation_price),
      opened_at: String(view.opened_at),
      closed_at: view.closed_at ? String(view.closed_at) : null,
      close_price: view.close_price === null ? null : Number(view.close_price),
      realized_pnl: view.realized_pnl === null ? null : Number(view.realized_pnl),
      decimals: view.decimals,
    };
  };

  const quotes: TerminalQuote[] = getQuotes()
    .filter((q) => !active || active.has(q.symbol))
    .map((q) => {
      const inst = getInstrument(q.symbol);
      return {
        symbol: q.symbol,
        slug: q.slug,
        name: q.name,
        shortName: q.shortName,
        badge: q.badge,
        category: q.category,
        exchange: q.exchange,
        price: q.price,
        changePct: q.changePct,
        decimals: q.decimals,
        color: q.color,
        sparkline: q.sparkline,
        maxLeverage: maxLeverageFor(q.category, inst?.maxLeverage ?? 1),
        product: productForCategory(q.category),
      };
    })
    .sort((a, b) => {
      // Keep the majors at the top of the default list.
      const order = ["BTC/USD", "ETH/USD", "NVDA", "SPY", "XAU/USD", "EUR/USD", "ES=F"];
      const ai = order.indexOf(a.symbol);
      const bi = order.indexOf(b.symbol);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      return 0;
    });

  const controls = await getControls();

  return (
    <div className="space-y-6">
      {(!controls.trading_enabled || controls.maintenance_mode) && <PausedNotice feature="New orders" />}
      <div>
        <p className="eyebrow">Trading terminal</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Trade <span className="neon-text">every market</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Stocks, ETFs, bonds, commodities, crypto, forex and futures — long or short with isolated margin.
          Fees are {numSetting(settings, "trade_fee_pct", 0.05).toFixed(2)}% of notional per side.
        </p>
      </div>

      <TradeTerminal
        initialSymbol={initialSymbol}
        initialCategory={initialCategory}
        quotes={quotes}
        positions={openRes.rows.map(toTerminal)}
        history={histRes.rows.map(toTerminal)}
        balance={Number(user.balance)}
        feePct={numSetting(settings, "trade_fee_pct", 0.05)}
        minMargin={numSetting(settings, "trade_min_margin", 10)}
      />
    </div>
  );
}
