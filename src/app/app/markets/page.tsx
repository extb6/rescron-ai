import { MarketBoard } from "@/components/markets/MarketBoard";
import { getActiveQuotes } from "@/lib/quotes";

export const metadata = { title: "Markets" };
export const dynamic = "force-dynamic";

export default async function AppMarketsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, quotes] = await Promise.all([searchParams, getActiveQuotes()]);

  return (
    <div className="space-y-6">
      <MarketBoard initial={quotes} initialCategory={category ?? "All"} tradeMode />
    </div>
  );
}
