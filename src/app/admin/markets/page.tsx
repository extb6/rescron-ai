import { Star, ToggleLeft, ToggleRight } from "lucide-react";
import { sql } from "@/lib/db";
import { CATEGORIES, INSTRUMENTS, CATEGORY_META } from "@/lib/instruments";
import { toggleFeaturedAction, toggleInstrumentAction } from "@/app/actions/admin";

export const metadata = { title: "Admin · Markets" };
export const dynamic = "force-dynamic";

type Row = { symbol: string; enabled: boolean; featured: boolean };

export default async function AdminMarketsPage() {
  const res = await sql<Row>("SELECT symbol, enabled, featured FROM instruments");
  const registry = new Map(res.rows.map((r) => [r.symbol, r]));

  const groups = CATEGORIES.map((cat) => ({
    category: cat,
    meta: CATEGORY_META[cat],
    items: INSTRUMENTS.filter((i) => i.category === cat).map((inst) => ({
      inst,
      enabled: registry.get(inst.symbol)?.enabled ?? true,
      featured: registry.get(inst.symbol)?.featured ?? false,
    })),
  })).filter((g) => g.items.length > 0);

  const total = INSTRUMENTS.length;
  const enabled = res.rows.filter((r) => r.enabled).length;
  const featured = res.rows.filter((r) => r.featured).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">Market registry</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Markets</h1>
          <p className="mt-1 text-sm text-slate-400">
            Close a market to block new orders immediately, or feature it on the public markets page.
          </p>
        </div>
        <div className="flex gap-2 font-mono text-[11px] text-slate-400">
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">{enabled}/{total} open</span>
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">{featured} featured</span>
        </div>
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.category} className="neon-card overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full" style={{ background: group.meta.color }} />
                <h2 className="text-sm font-semibold text-white">{group.meta.label}</h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {group.items.length} instruments
                </span>
              </div>
              <span className="hidden text-[11px] text-slate-500 sm:block">{group.meta.blurb}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    <th className="px-5 py-2.5 font-medium">Symbol</th>
                    <th className="px-3 py-2.5 font-medium">Name</th>
                    <th className="px-3 py-2.5 text-right font-medium">Max leverage</th>
                    <th className="px-3 py-2.5 text-right font-medium">Status</th>
                    <th className="px-3 py-2.5 text-right font-medium">Featured</th>
                  </tr>
                </thead>
                <tbody>
                  {group.items.map(({ inst, enabled: isOn, featured: isFeat }) => (
                    <tr key={inst.symbol} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                      <td className="px-5 py-2.5 font-mono font-semibold text-white">{inst.symbol}</td>
                      <td className="px-3 py-2.5 text-slate-400">{inst.name}</td>
                      <td className="num px-3 py-2.5 text-right font-mono text-slate-300">{inst.maxLeverage}x</td>
                      <td className="px-3 py-2.5 text-right">
                        <form action={toggleInstrumentAction} className="inline-flex">
                          <input type="hidden" name="symbol" value={inst.symbol} />
                          <button
                            type="submit"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                              isOn
                                ? "bg-up/10 text-up hover:bg-up/20"
                                : "bg-white/[0.05] text-slate-400 hover:bg-white/[0.09]"
                            }`}
                          >
                            {isOn ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
                            {isOn ? "Open" : "Closed"}
                          </button>
                        </form>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <form action={toggleFeaturedAction} className="inline-flex">
                          <input type="hidden" name="symbol" value={inst.symbol} />
                          <button
                            type="submit"
                            title="Toggle featured on /markets"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                              isFeat
                                ? "bg-neon-amber/10 text-neon-amber hover:bg-neon-amber/20"
                                : "bg-white/[0.03] text-slate-500 hover:bg-white/[0.07] hover:text-slate-200"
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${isFeat ? "fill-current" : ""}`} />
                            {isFeat ? "Featured" : "Standard"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
