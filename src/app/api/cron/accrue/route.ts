import { NextRequest, NextResponse } from "next/server";
import { accrueAll } from "@/lib/profit";
import { settleDueTrades } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }
  try {
    const users = await accrueAll();
    const trades = await settleDueTrades();
    return NextResponse.json({ ok: true, usersProcessed: users, portfolioTradesSettled: trades, time: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "unknown" }, { status: 500 });
  }
}
