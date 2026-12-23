import { notFound } from "next/navigation";
import { TradeView } from "@/components/app/TradeView";
import { getInstrumentBySlug } from "@/lib/instruments";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inst = getInstrumentBySlug(slug);
  return { title: inst ? `Trade ${inst.symbol}` : "Trade" };
}

export default async function TradeSymbolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inst = getInstrumentBySlug(slug);
  if (!inst) notFound();
  return <TradeView initialSymbol={inst.symbol} />;
}
