import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await sql("SELECT 1");
    return NextResponse.json({ ok: true, service: "vornexchain", database: "connected", time: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { ok: false, service: "vornexchain", database: "unavailable", error: err instanceof Error ? err.message : "unknown" },
      { status: 503 },
    );
  }
}
