import { TradeView } from "@/components/app/TradeView";

export const metadata = { title: "Trade" };
export const dynamic = "force-dynamic";

export default async function TradePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return <TradeView initialCategory={category} />;
}
