import { hasDatabase, sql } from "./db";
import { getQuotes, type Quote } from "./market";

/** Quotes for instruments that are enabled in the admin market registry. */
export async function getActiveQuotes(now = Date.now()): Promise<Quote[]> {
  const quotes = getQuotes(now);
  if (!hasDatabase()) return quotes;
  try {
    const res = await sql<{ symbol: string }>("SELECT symbol FROM instruments WHERE enabled = TRUE");
    const enabled = new Set(res.rows.map((r) => r.symbol));
    if (enabled.size === 0) return quotes;
    return quotes.filter((q) => enabled.has(q.symbol));
  } catch {
    return quotes;
  }
}

export async function getActiveSymbols(): Promise<Set<string> | null> {
  if (!hasDatabase()) return null;
  try {
    const res = await sql<{ symbol: string }>("SELECT symbol FROM instruments WHERE enabled = TRUE");
    return new Set(res.rows.map((r) => r.symbol));
  } catch {
    return null;
  }
}
