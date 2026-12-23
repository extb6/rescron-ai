import { NextResponse } from "next/server";
import { getInstrument } from "@/lib/instruments";
import { getHistory, isRangeKey, getQuote } from "@/lib/market";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const symbol = url.searchParams.get("symbol") || "";
  const rangeParam = url.searchParams.get("range");
  const range = isRangeKey(rangeParam) ? rangeParam : "1D";
  const inst = getInstrument(symbol);
  if (!inst) return NextResponse.json({ error: "Unknown symbol" }, { status: 404 });

  const now = Date.now();
  const quote = getQuote(symbol, now);
  return NextResponse.json(
    {
      symbol: inst.symbol,
      range,
      decimals: inst.decimals,
      positive: quote.changePct >= 0,
      history: getHistory(inst, range, now),
      price: quote.price,
      changePct: quote.changePct,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
