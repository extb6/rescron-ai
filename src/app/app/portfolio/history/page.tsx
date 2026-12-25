import Link from "next/link";
import { ArrowLeft, Clock, History } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { money, statusColor } from "@/lib/format";
import { getUserPortfolioTrades } from "@/lib/portfolio";
import { EmptyState, Panel } from "@/components/ui/DashboardUI";

export const metadata = { title: "Trade History" };
export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  forex: "Forex",
  margin: "Margin",
  futures: "Futures",
};

export default async function PortfolioHistoryPage() {
  const user = await requireUser();
  const trades = await getUserPortfolioTrades(user.id, "history");
  const totalProfit = trades.reduce((s, t) => s + t.profit, 0);
  const totalFees = trades.reduce((s, t) => s + t.fee, 0);
  const totalPayout = trades.reduce((s, t) => s + t.payout, 0);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/app/portfolio" className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Trade Portfolio
        </Link>
        <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-white">
          <History className="h-6 w-6 text-brand-bright" /> Trade history
        </h1>
        <p className="mt-1 text-sm text-slate-400">Every settled Forex, Margin and Futures trade with its profit, fee and payout.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="neon-card p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Total profit</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-lime">+{money(totalProfit)}</p>
        </div>
        <div className="neon-card p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Fees deducted</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-amber">{money(totalFees)}</p>
        </div>
        <div className="neon-card p-4">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Total payouts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{money(totalPayout)}</p>
        </div>
      </div>

      <Panel title="Settled trades" subtitle={`${trades.length} closed trade${trades.length === 1 ? "" : "s"}`} icon={Clock}>
        {trades.length === 0 ? (
          <EmptyState icon={History} title="No settled trades yet" description="Once a trade's timer ends, it will appear here with its payout breakdown." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="pb-3 pr-3 font-semibold">Market</th>
                  <th className="pb-3 pr-3 font-semibold">Type</th>
                  <th className="pb-3 pr-3 font-semibold">Side</th>
                  <th className="pb-3 pr-3 text-right font-semibold">Stake</th>
                  <th className="pb-3 pr-3 text-right font-semibold">Profit</th>
                  <th className="pb-3 pr-3 text-right font-semibold">Fee</th>
                  <th className="pb-3 pr-3 text-right font-semibold">Payout</th>
                  <th className="pb-3 pr-3 font-semibold">Opened</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {trades.map((t) => (
                  <tr key={t.id} className="text-slate-300">
                    <td className="py-3 pr-3 font-semibold text-white">{t.symbol}</td>
                    <td className="py-3 pr-3">{TYPE_LABEL[t.trade_type] ?? t.trade_type}</td>
                    <td className="py-3 pr-3">
                      <span className={t.side === "short" ? "text-neon-red" : "text-neon-lime"}>{t.side.toUpperCase()}</span>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono">{money(t.amount)}</td>
                    <td className="py-3 pr-3 text-right font-mono text-neon-lime">+{money(t.profit)}</td>
                    <td className="py-3 pr-3 text-right font-mono text-slate-400">{money(t.fee)}</td>
                    <td className="py-3 pr-3 text-right font-mono font-semibold text-white">{money(t.payout)}</td>
                    <td className="py-3 pr-3 text-slate-500">
                      {new Date(t.opened_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="py-3">
                      <span className={`badge ${statusColor(t.status)}`}>{t.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
