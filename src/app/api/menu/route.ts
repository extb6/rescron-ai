import { NextRequest, NextResponse } from "next/server";
import { getMenu } from "@/lib/menus";
import { visibleMenu } from "@/lib/menu-types";

export const dynamic = "force-dynamic";

/** Public menu feed for the marketing site navbar. User/admin menus are never exposed here. */
export async function GET(req: NextRequest) {
  const location = req.nextUrl.searchParams.get("location") || "frontend";
  if (location !== "frontend") {
    return NextResponse.json({ error: "Unknown menu" }, { status: 404 });
  }
  try {
    const items = await getMenu("frontend");
    return NextResponse.json(
      { items: visibleMenu(items) },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch {
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
