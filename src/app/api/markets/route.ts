import { NextResponse } from "next/server";
import { getQuotes } from "@/lib/market";
import { getActiveSymbols } from "@/lib/quotes";

export const dynamic = "force-dynamic";

export async function GET() {
  const now = Date.now();
  const active = await getActiveSymbols();
  const quotes = getQuotes(now)
    .filter((q) => !active || active.has(q.symbol))
    .map((q) => ({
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
      updatedAt: q.updatedAt,
    }));

  return NextResponse.json(
    { quotes, at: now },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
