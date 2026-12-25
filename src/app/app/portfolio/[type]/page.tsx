import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CandlestickChart, Layers, Power, ShieldCheck, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/format";
import {
  PORTFOLIO_TYPE_BY_ID,
  getPortfolioSettings,
  getUserPortfolioTrades,
  getUserTradeAccounts,
  type TradeTypeId,
} from "@/lib/portfolio";
import { kycBlockMessage } from "@/lib/kyc";
import { INSTRUMENTS } from "@/lib/instruments";
import { markPrice } from "@/lib/trade";
import { toLiveTrade } from "@/lib/portfolio-view";
import { PortfolioTerminal, type TerminalInstrument } from "@/components/app/PortfolioTerminal";
import { ActivateAccountButton } from "@/components/app/ActivateAccountButton";

export const dynamic = "force-dynamic";

const TYPE_ICONS: Record<string, typeof CandlestickChart> = {
  forex: CandlestickChart,
  margin: Layers,
  futures: TrendingUp,
};

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const meta = PORTFOLIO_TYPE_BY_ID.get(type as TradeTypeId);
  return { title: meta ? `${meta.name} Terminal` : "Trade Portfolio" };
}

export default async function PortfolioTerminalPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const meta = PORTFOLIO_TYPE_BY_ID.get(type as TradeTypeId);
  if (!meta) notFound();

  const user = await requireUser();
  const [settings, accounts, active, kycMsg] = await Promise.all([
    getPortfolioSettings(),
    getUserTradeAccounts(user.id),
    getUserPortfolioTrades(user.id, "active"),
    kycBlockMessage(user, "portfolio"),
  ]);
  const cfg = settings.types[meta.id];
  const accountActive = accounts.some((a) => a.trade_type === meta.id && a.status === "active");
  const typeActive = active.filter((t) => t.trade_type === meta.id);
  const Icon = TYPE_ICONS[meta.id] ?? CandlestickChart;

  const pool = meta.categories
    ? INSTRUMENTS.filter((i) => meta.categories!.includes(i.category))
    : INSTRUMENTS;
  const instruments: TerminalInstrument[] = pool.slice(0, 90).map((i) => ({
    symbol: i.symbol,
    name: i.name,
    category: i.category,
    price: markPrice(i.symbol) || i.basePrice,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/app/portfolio" className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Trade Portfolio
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10" style={{ background: `${meta.accent}1f`, color: meta.accent }}>
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white sm:text-2xl">{meta.name} Terminal</h1>
              <p className="text-xs font-medium" style={{ color: meta.accent }}>{meta.tagline}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-right">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Available balance</p>
          <p className="font-mono text-lg font-bold text-white">{money(user.balance)}</p>
        </div>
      </div>

      <p className="max-w-3xl text-sm leading-relaxed text-slate-400">{meta.description}</p>

      {kycMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.07] px-4 py-3 text-xs text-neon-amber">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> {kycMsg}</span>
          <Link href="/app/settings?tab=kyc" className="font-semibold underline underline-offset-2">Verify identity</Link>
        </div>
      )}

      {!cfg.enabled ? (
        <div className="neon-card py-12 text-center">
          <Power className="mx-auto h-8 w-8 text-slate-600" />
          <p className="mt-3 text-sm text-slate-300">{meta.name} is temporarily unavailable.</p>
          <p className="mt-1 text-xs text-slate-500">Please check back later or contact support.</p>
        </div>
      ) : !accountActive ? (
        <div className="neon-card mx-auto max-w-xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10" style={{ background: `${meta.accent}1f`, color: meta.accent }}>
            <Icon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-white">Activate your {meta.name} account</h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            {meta.description} Activation requires an available balance of at least {money(cfg.minAccount)} and takes effect immediately.
          </p>
          <div className="mx-auto mt-5 max-w-xs">
            <ActivateAccountButton tradeType={meta.id} label={`Activate ${meta.name} account`} />
          </div>
        </div>
      ) : (
        <PortfolioTerminal
          tradeType={meta.id}
          typeName={meta.name}
          accent={meta.accent}
          instruments={instruments}
          settings={{
            minStake: settings.minStake,
            maxStake: settings.maxStake,
            feePct: settings.feePct,
            durations: settings.durations.map((m) => {
              const labels: Record<number, string> = {
                5: "5 minutes",
                15: "15 minutes",
                30: "30 minutes",
                60: "1 hour",
                120: "2 hours",
                1440: "1 day",
                4320: "3 days",
                10080: "7 days",
              };
              return { minutes: m, label: labels[m] ?? `${m} minutes` };
            }),
            maxLeverage: cfg.maxLeverage,
          }}
          active={typeActive.map(toLiveTrade)}
          blocked={Boolean(user.trading_blocked)}
        />
      )}
    </div>
  );
}
