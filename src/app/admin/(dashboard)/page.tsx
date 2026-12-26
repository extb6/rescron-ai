import Link from "next/link";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  CreditCard,
  FileText,
  Hash,
  TrendingUp,
  Users,
} from "lucide-react";
import { sql } from "@/lib/db";
import { money, priceStr, statusLabel } from "@/lib/format";
import { paymentMethodLabel } from "@/lib/payment-methods";
import { AdmCard, CardPill, MiniStat, RecentTable } from "@/components/admin/AdminDashboardKit";
import { AdminEquityDonut, type EquitySegment } from "@/components/admin/AdminEquityDonut";
import {
  AdminTransactionChart,
  type ChartData,
  type ChartPoint,
  type ChartRange,
  type ChartTab,
} from "@/components/admin/AdminTransactionChart";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

type UserStats = {
  total: number;
  active: number;
  banned: number;
  today: number;
  email_verified: number;
  email_pending: number;
  kyc_verified: number;
  kyc_pending: number;
};

type EquityRow = {
  wallets: number;
  futures_trade: number;
  margin_trade: number;
  forex_trade: number;
  futures_pos: number;
  margin_pos: number;
  stocks: number;
  etfs: number;
  bonds: number;
};

type InvestRow = {
  total_count: number;
  total_capital: number;
  active_count: number;
  active_capital: number;
  completed_count: number;
  completed_capital: number;
  roi_total: number;
  roi_paid: number;
  roi_pending: number;
};

type DepositRow = { id: number; amount: number; status: string; method: string; created_at: string; user_name: string };
type WithdrawalRow = { id: number; amount: number; status: string; method: string; created_at: string; user_name: string };
type InvestmentRow = { id: number; capital: number; status: string; created_at: string; plan_name: string; user_name: string };
type EarningRow = { id: number; activation_id: number; profit: number; profit_percent: number; created_at: string; user_name: string };
type TxRow = { id: number; type: string; amount: number; description: string; created_at: string; user_name: string };
type PositionRow = {
  id: number;
  symbol: string;
  side: string;
  product: string;
  category: string;
  qty: number;
  entry_price: number;
  margin: number;
  fee: number;
  close_price: number | null;
  realized_pnl: number | null;
  status: string;
  opened_at: string;
  user_name: string;
};
type ForexOrderRow = {
  id: number;
  symbol: string;
  side: string;
  amount: number;
  entry_price: number;
  status: string;
  created_at: string;
  user_name: string;
};
type DailyRow = { day: string; type?: string; total: number };

function tileMoney(v: number) {
  return Math.abs(v) >= 100000 ? money(v, { compact: true }) : money(v);
}

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

function monthKey(d: Date) {
  return d.toISOString().slice(0, 7);
}

function buildChartData(input: {
  txDaily: DailyRow[];
  depDaily: DailyRow[];
  wdrDaily: DailyRow[];
  invDaily: DailyRow[];
  invProfitDaily: DailyRow[];
}): ChartData {
  const txC = new Map<string, number>();
  const txD = new Map<string, number>();
  for (const r of input.txDaily) {
    const target = r.type === "debit" ? txD : txC;
    target.set(r.day, (target.get(r.day) ?? 0) + Number(r.total));
  }
  const depC = new Map<string, number>();
  for (const r of input.depDaily) depC.set(r.day, (depC.get(r.day) ?? 0) + Number(r.total));
  const wdrD = new Map<string, number>();
  for (const r of input.wdrDaily) wdrD.set(r.day, (wdrD.get(r.day) ?? 0) + Number(r.total));
  const invD = new Map<string, number>();
  for (const r of input.invDaily) invD.set(r.day, (invD.get(r.day) ?? 0) + Number(r.total));
  const invC = new Map<string, number>();
  for (const r of input.invProfitDaily) invC.set(r.day, (invC.get(r.day) ?? 0) + Number(r.total));

  const toMonth = (daily: Map<string, number>) => {
    const out = new Map<string, number>();
    daily.forEach((v, k) => {
      const mk = k.slice(0, 7);
      out.set(mk, (out.get(mk) ?? 0) + v);
    });
    return out;
  };
  const months = {
    txC: toMonth(txC),
    txD: toMonth(txD),
    depC: toMonth(depC),
    wdrD: toMonth(wdrD),
    invD: toMonth(invD),
    invC: toMonth(invC),
  };

  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const dailyRange = (cMap: Map<string, number>, dMap: Map<string, number>, days: number): ChartPoint[] => {
    const out: ChartPoint[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(todayUtc);
      d.setUTCDate(todayUtc.getUTCDate() - i);
      const k = dayKey(d);
      out.push({
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
        credit: cMap.get(k) ?? 0,
        debit: dMap.get(k) ?? 0,
      });
    }
    return out;
  };

  const monthlyRange = (cMap: Map<string, number>, dMap: Map<string, number>, count: number): ChartPoint[] => {
    const out: ChartPoint[] = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const k = monthKey(d);
      out.push({
        label: d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
        credit: cMap.get(k) ?? 0,
        debit: dMap.get(k) ?? 0,
      });
    }
    return out;
  };

  const ytdMonths = now.getUTCMonth() + 1;
  const ytdSeries = (
    cMap: Map<string, number>,
    dMap: Map<string, number>,
    dailyC: Map<string, number>,
    dailyD: Map<string, number>,
  ): ChartPoint[] => {
    if (ytdMonths <= 1) {
      // January — show daily points for the year so far.
      const out: ChartPoint[] = [];
      const start = Date.UTC(now.getUTCFullYear(), 0, 1);
      const dayCount = Math.floor((todayUtc.getTime() - start) / 86_400_000) + 1;
      for (let i = 0; i < dayCount; i++) {
        const d = new Date(start + i * 86_400_000);
        const k = dayKey(d);
        out.push({
          label: d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
          credit: dailyC.get(k) ?? 0,
          debit: dailyD.get(k) ?? 0,
        });
      }
      return out;
    }
    return monthlyRange(cMap, dMap, ytdMonths);
  };

  const makeTab = (
    cDaily: Map<string, number>,
    dDaily: Map<string, number>,
    cMonth: Map<string, number>,
    dMonth: Map<string, number>,
  ): Record<ChartRange, ChartPoint[]> => ({
    "7d": dailyRange(cDaily, dDaily, 7),
    "30d": dailyRange(cDaily, dDaily, 30),
    "1y": monthlyRange(cMonth, dMonth, 12),
    ytd: ytdSeries(cMonth, dMonth, cDaily, dDaily),
  });

  const data: Record<ChartTab, Record<ChartRange, ChartPoint[]>> = {
    transactions: makeTab(txC, txD, months.txC, months.txD),
    deposits: makeTab(depC, new Map(), months.depC, new Map()),
    withdrawals: makeTab(new Map(), wdrD, new Map(), months.wdrD),
    investments: makeTab(invC, invD, months.invC, months.invD),
  };
  return data;
}

function SideBadge({ side }: { side: string }) {
  const long = side === "long" || side === "buy";
  return (
    <span
      className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] ${
        long ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" : "border-rose-400/25 bg-rose-400/10 text-rose-300"
      }`}
    >
      {side}
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  const s = status.toLowerCase();
  const cls =
    s === "completed" || s === "approved" || s === "active"
      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
      : s === "pending" || s === "processing"
        ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
        : s === "rejected" || s === "failed" || s === "cancelled"
          ? "border-rose-400/25 bg-rose-400/10 text-rose-300"
          : "border-white/10 bg-white/5 text-slate-300";
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] ${cls}`}>
      {statusLabel(status)}
    </span>
  );
}

function ModuleCard({
  title,
  icon: Icon,
  accent,
  positions,
}: {
  title: string;
  icon: typeof Hash;
  accent: { ring: string; text: string };
  positions: PositionRow[];
}) {
  const open = positions.filter((p) => p.status === "open");
  const closed = positions.filter((p) => p.status !== "open");
  const bought = positions.reduce((sum, p) => sum + Number(p.qty) * Number(p.entry_price), 0);
  const sold = closed.reduce((sum, p) => sum + Number(p.qty) * Number(p.close_price ?? 0), 0);
  const fee = positions.reduce((sum, p) => sum + Number(p.fee), 0);
  const value = open.reduce((sum, p) => sum + Number(p.margin), 0);
  const pnl = closed.reduce((sum, p) => sum + Number(p.realized_pnl ?? 0), 0);
  const pnlPct = bought > 0 ? (pnl / bought) * 100 : 0;

  return (
    <AdmCard className="!p-5 self-start">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent.ring} ${accent.text}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">{title}</h3>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">{open.length} holdings</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-sm font-bold text-emerald-300">+{money(pnl)}</p>
          <p className="font-mono text-[10px] text-emerald-300">▲ {pnlPct.toFixed(2)}%</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="adm-tile text-left">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Bought</p>
          <p className="mt-1.5 font-mono text-[15px] font-bold text-white num">{money(bought)}</p>
          <p className="mt-1 font-mono text-[9.5px] text-slate-500">Fee: {money(fee)}</p>
        </div>
        <div className="adm-tile text-left">
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Sold</p>
          <p className="mt-1.5 font-mono text-[15px] font-bold text-white num">{money(sold)}</p>
          <p className="mt-1 font-mono text-[9.5px] text-slate-500">Fee: {money(fee)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3.5">
        <span className="adm-caption">Portfolio value</span>
        <span className="font-mono text-lg font-bold text-white num">{money(value)}</span>
      </div>
    </AdmCard>
  );
}

export default async function AdminPage() {
  const [
    userStatsRes,
    equityRes,
    investRes,
    planCountRes,
    depositsRes,
    withdrawalsRes,
    investmentsRes,
    earningsRes,
    txRes,
    positionsRes,
    forexOrdersRes,
    txDailyRes,
    depDailyRes,
    wdrDailyRes,
    invDailyRes,
    invProfitDailyRes,
  ] = await Promise.all([
    sql<UserStats>(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'active')::int AS active,
         COUNT(*) FILTER (WHERE status <> 'active')::int AS banned,
         COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE)::int AS today,
         COUNT(*) FILTER (WHERE email_verified)::int AS email_verified,
         COUNT(*) FILTER (WHERE NOT email_verified)::int AS email_pending,
         COUNT(*) FILTER (WHERE kyc_status = 'verified')::int AS kyc_verified,
         COUNT(*) FILTER (WHERE kyc_status = 'pending')::int AS kyc_pending
       FROM users`,
    ),
    sql<EquityRow>(
      `SELECT
         (SELECT COALESCE(SUM(balance),0)::float8 FROM users) AS wallets,
         (SELECT COALESCE(SUM(amount),0)::float8 FROM portfolio_trades WHERE status IN ('active','suspended') AND trade_type = 'futures') AS futures_trade,
         (SELECT COALESCE(SUM(amount),0)::float8 FROM portfolio_trades WHERE status IN ('active','suspended') AND trade_type = 'margin') AS margin_trade,
         (SELECT COALESCE(SUM(amount),0)::float8 FROM portfolio_trades WHERE status IN ('active','suspended') AND trade_type = 'forex') AS forex_trade,
         (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE status = 'open' AND product = 'futures') AS futures_pos,
         (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE status = 'open' AND product = 'margin') AS margin_pos,
         (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE status = 'open' AND category = 'Stocks') AS stocks,
         (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE status = 'open' AND category = 'ETFs') AS etfs,
         (SELECT COALESCE(SUM(margin),0)::float8 FROM positions WHERE status = 'open' AND category = 'Bonds') AS bonds`,
    ),
    sql<InvestRow>(
      `SELECT
         COUNT(*)::int AS total_count,
         COALESCE(SUM(capital),0)::float8 AS total_capital,
         COUNT(*) FILTER (WHERE status = 'active')::int AS active_count,
         COALESCE(SUM(capital) FILTER (WHERE status = 'active'),0)::float8 AS active_capital,
         COUNT(*) FILTER (WHERE status <> 'active')::int AS completed_count,
         COALESCE(SUM(capital) FILTER (WHERE status <> 'active'),0)::float8 AS completed_capital,
         COALESCE(SUM(profit),0)::float8 AS roi_total,
         COALESCE(SUM(profit - pending_payout),0)::float8 AS roi_paid,
         COALESCE(SUM(pending_payout),0)::float8 AS roi_pending
       FROM plan_activations`,
    ),
    sql<{ total: number }>("SELECT COUNT(*)::int AS total FROM plans WHERE status = TRUE"),
    sql<DepositRow>(
      `SELECT d.id, d.amount::float8 AS amount, d.status, d.method, d.created_at, u.name AS user_name
       FROM deposits d JOIN users u ON u.id = d.user_id ORDER BY d.created_at DESC LIMIT 10`,
    ),
    sql<WithdrawalRow>(
      `SELECT w.id, w.amount::float8 AS amount, w.status, w.method, w.created_at, u.name AS user_name
       FROM withdrawals w JOIN users u ON u.id = w.user_id ORDER BY w.created_at DESC LIMIT 10`,
    ),
    sql<InvestmentRow>(
      `SELECT a.id, a.capital::float8 AS capital, a.status, a.created_at, p.name AS plan_name, u.name AS user_name
       FROM plan_activations a JOIN plans p ON p.id = a.plan_id JOIN users u ON u.id = a.user_id
       ORDER BY a.created_at DESC LIMIT 10`,
    ),
    sql<EarningRow>(
      `SELECT h.id, h.activation_id, h.profit::float8 AS profit, h.profit_percent::float8 AS profit_percent, h.created_at, u.name AS user_name
       FROM plan_histories h JOIN users u ON u.id = h.user_id ORDER BY h.created_at DESC LIMIT 10`,
    ),
    sql<TxRow>(
      `SELECT t.id, t.type, t.amount::float8 AS amount, t.description, t.created_at, u.name AS user_name
       FROM transactions t JOIN users u ON u.id = t.user_id ORDER BY t.created_at DESC LIMIT 10`,
    ),
    sql<PositionRow>(
      `SELECT p.id, p.symbol, p.side, p.product, p.category, p.qty::float8 AS qty, p.entry_price::float8 AS entry_price,
              p.margin::float8 AS margin, p.fee::float8 AS fee, p.close_price::float8 AS close_price,
              p.realized_pnl::float8 AS realized_pnl, p.status, p.opened_at, u.name AS user_name
       FROM positions p JOIN users u ON u.id = p.user_id ORDER BY p.opened_at DESC LIMIT 120`,
    ),
    sql<ForexOrderRow>(
      `SELECT t.id, t.symbol, t.side, t.amount::float8 AS amount, t.entry_price::float8 AS entry_price,
              t.status, t.created_at, u.name AS user_name
       FROM portfolio_trades t JOIN users u ON u.id = t.user_id
       WHERE t.trade_type = 'forex' ORDER BY t.created_at DESC LIMIT 10`,
    ),
    sql<DailyRow>(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, type, COALESCE(SUM(amount),0)::float8 AS total
       FROM transactions WHERE created_at >= NOW() - INTERVAL '400 days' GROUP BY 1, 2`,
    ),
    sql<DailyRow>(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, COALESCE(SUM(amount),0)::float8 AS total
       FROM deposits WHERE status = 'completed' AND created_at >= NOW() - INTERVAL '400 days' GROUP BY 1`,
    ),
    sql<DailyRow>(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, COALESCE(SUM(amount),0)::float8 AS total
       FROM withdrawals WHERE status = 'completed' AND created_at >= NOW() - INTERVAL '400 days' GROUP BY 1`,
    ),
    sql<DailyRow>(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, COALESCE(SUM(capital),0)::float8 AS total
       FROM plan_activations WHERE created_at >= NOW() - INTERVAL '400 days' GROUP BY 1`,
    ),
    sql<DailyRow>(
      `SELECT to_char(created_at::date, 'YYYY-MM-DD') AS day, COALESCE(SUM(profit),0)::float8 AS total
       FROM plan_histories WHERE created_at >= NOW() - INTERVAL '400 days' GROUP BY 1`,
    ),
  ]);

  const stats = userStatsRes.rows[0] ?? {
    total: 0,
    active: 0,
    banned: 0,
    today: 0,
    email_verified: 0,
    email_pending: 0,
    kyc_verified: 0,
    kyc_pending: 0,
  };
  const eq = equityRes.rows[0] ?? {
    wallets: 0,
    futures_trade: 0,
    margin_trade: 0,
    forex_trade: 0,
    futures_pos: 0,
    margin_pos: 0,
    stocks: 0,
    etfs: 0,
    bonds: 0,
  };
  const inv = investRes.rows[0] ?? {
    total_count: 0,
    total_capital: 0,
    active_count: 0,
    active_capital: 0,
    completed_count: 0,
    completed_capital: 0,
    roi_total: 0,
    roi_paid: 0,
    roi_pending: 0,
  };
  const totalPlans = planCountRes.rows[0]?.total ?? 0;
  const deposits = depositsRes.rows;
  const withdrawals = withdrawalsRes.rows;
  const investments = investmentsRes.rows;
  const earnings = earningsRes.rows;
  const transactions = txRes.rows;
  const positions = positionsRes.rows;
  const forexOrders = forexOrdersRes.rows;

  const futuresEquity = Number(eq.futures_trade) + Number(eq.futures_pos);
  const marginEquity = Number(eq.margin_trade) + Number(eq.margin_pos);
  const forexEquity = Number(eq.forex_trade);
  const stocksEquity = Number(eq.stocks);
  const etfsEquity = Number(eq.etfs);
  const bondsEquity = Number(eq.bonds);
  const wallets = Number(eq.wallets);
  const totalEquity = wallets + futuresEquity + marginEquity + forexEquity + stocksEquity + etfsEquity + bondsEquity;

  const roiTotal = Math.max(0, Number(inv.roi_total));
  const roiPaid = Math.max(0, Math.min(roiTotal, Number(inv.roi_paid)));
  const roiPending = Math.max(0, Number(inv.roi_pending));
  const paidPct = roiTotal > 0 ? Math.min(100, (roiPaid / roiTotal) * 100) : 0;

  const pendingDeposits = deposits.filter((d) => d.status === "pending").length;
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending").length;

  const depLabels: Record<string, string> = Object.fromEntries(
    await Promise.all(Array.from(new Set(deposits.map((d) => d.method))).map(async (m) => [m, await paymentMethodLabel("deposit", m)])),
  );

  const chartData = buildChartData({
    txDaily: txDailyRes.rows,
    depDaily: depDailyRes.rows,
    wdrDaily: wdrDailyRes.rows,
    invDaily: invDailyRes.rows,
    invProfitDaily: invProfitDailyRes.rows,
  });

  const equitySegments: EquitySegment[] = [
    { label: "Accounts", value: wallets, color: "#5b8cff" },
    { label: "Futures", value: futuresEquity, color: "#ff6b7a" },
    { label: "Margin", value: marginEquity, color: "#fbbf24" },
    { label: "Forex", value: forexEquity, color: "#22d3ee" },
    { label: "Stocks", value: stocksEquity, color: "#a855f7" },
    { label: "ETFs", value: etfsEquity, color: "#f472b6" },
    { label: "Bonds", value: bondsEquity, color: "#64748b" },
  ];

  const futuresOrders = positions.filter((p) => p.product === "futures");
  const marginOrders = positions.filter((p) => p.product === "margin");
  const stockPositions = positions.filter((p) => p.category === "Stocks");
  const etfPositions = positions.filter((p) => p.category === "ETFs");
  const bondPositions = positions.filter((p) => p.category === "Bonds");

  const tradingRows = [
    { name: "Futures", tag: "Live", value: futuresEquity, color: "#ff6b7a", tagColor: "#ff8b96" },
    { name: "Margin", tag: "Live", value: marginEquity, color: "#fbbf24", tagColor: "#fbbf24" },
    { name: "Forex", tag: "Live", value: forexEquity, color: "#22d3ee", tagColor: "#22d3ee" },
    { name: "Forex", tag: "Demo", value: 0, color: "#64748b", tagColor: "#64748b" },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Users + System equity + Investments */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-3 xl:gap-5">
        <AdmCard>
          <div className="flex items-center justify-between gap-3">
            <CardPill className="border-brand/25 bg-brand/10 text-brand-bright">Users</CardPill>
            <span className="adm-pill">
              today <b className="text-brand-bright">+{stats.today}</b>
            </span>
          </div>
          <p className="adm-big mt-5">{stats.total}</p>
          <p className="adm-caption mt-2">Total registered users</p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <MiniStat label="Active" value={stats.active} color="text-emerald-300" />
            <MiniStat label="Banned" value={stats.banned} color="text-rose-300" />
            <MiniStat label="Today" value={stats.today} color="text-brand-bright" />
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Email verified</p>
              <div className="mt-2 flex items-end justify-between gap-2">
                <span className="font-mono text-lg font-bold leading-none text-white num">{stats.email_verified}</span>
                <span className="font-mono text-[10px] text-amber-300">{stats.email_pending} pend.</span>
              </div>
            </div>
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">KYC verified</p>
              <div className="mt-2 flex items-end justify-between gap-2">
                <span className="font-mono text-lg font-bold leading-none text-emerald-300 num">{stats.kyc_verified}</span>
                <span className="font-mono text-[10px] text-amber-300">{stats.kyc_pending} pend.</span>
              </div>
            </div>
          </div>

          <Link href="/admin/users" className="adm-action mt-4 w-full border-brand/25 bg-brand/10 text-brand-bright">
            <Users className="h-4 w-4" /> Manage users
          </Link>
        </AdmCard>

        <AdmCard>
          <div className="flex items-center justify-between gap-3">
            <CardPill className="border-violet-400/25 bg-violet-400/10 text-violet-300">System equity</CardPill>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" /> Live
            </span>
          </div>
          <p className="adm-big mt-5">{money(totalEquity)}</p>
          <p className="adm-caption mt-2">Total assets under management</p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">User wallets</p>
              <p className="mt-1.5 font-mono text-[15px] font-bold text-white num">{tileMoney(wallets)}</p>
            </div>
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Futures</p>
              <p className="mt-1.5 font-mono text-[15px] font-bold text-rose-300 num">{tileMoney(futuresEquity)}</p>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2.5">
            <MiniStat label="Margin" value={tileMoney(marginEquity)} color="text-amber-300" />
            <MiniStat label="Forex" value={tileMoney(forexEquity)} color="text-cyan-300" />
            <MiniStat label="Stocks" value={tileMoney(stocksEquity)} color="text-violet-300" />
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <MiniStat label="ETFs" value={tileMoney(etfsEquity)} color="text-pink-300" />
            <MiniStat label="Bonds" value={tileMoney(bondsEquity)} color="text-slate-300" />
          </div>
        </AdmCard>

        <AdmCard tone="emerald">
          <div className="flex items-center justify-between gap-3">
            <CardPill className="border-emerald-400/25 bg-emerald-400/10 text-emerald-300">Investments</CardPill>
            <span className="adm-pill">
              plans <b className="text-emerald-300">{inv.active_count}</b> / {totalPlans}
            </span>
          </div>
          <p className="adm-big mt-5">
            <span className="text-emerald-200">{money(Number(inv.total_capital))}</span>
          </p>
          <p className="adm-caption mt-2">
            {inv.total_count} total investment{inv.total_count === 1 ? "" : "s"}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Active capital</p>
              <p className="mt-1.5 font-mono text-[15px] font-bold text-emerald-300 num">{tileMoney(Number(inv.active_capital))}</p>
              <p className="mt-1 font-mono text-[9.5px] text-slate-500">{inv.active_count} plans</p>
            </div>
            <div className="adm-tile text-left">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">Completed</p>
              <p className="mt-1.5 font-mono text-[15px] font-bold text-white num">{tileMoney(Number(inv.completed_capital))}</p>
              <p className="mt-1 font-mono text-[9.5px] text-slate-500">{inv.completed_count} plans</p>
            </div>
          </div>

          <div className="adm-tile mt-2.5 text-left">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">ROI</p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Total</p>
                <p className="mt-1 font-mono text-[13px] font-bold text-emerald-300 num">{tileMoney(roiTotal)}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Paid</p>
                <p className="mt-1 font-mono text-[13px] font-bold text-white num">{tileMoney(roiPaid)}</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Pending</p>
                <p className="mt-1 font-mono text-[13px] font-bold text-amber-300 num">{tileMoney(roiPending)}</p>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-400" style={{ width: `${paidPct}%` }} />
            </div>
            <p className="mt-1.5 text-right font-mono text-[9.5px] text-slate-500">{paidPct.toFixed(1)}% paid out</p>
          </div>
        </AdmCard>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <Link href="/admin/users" className="adm-action border-brand/25 bg-brand/10 text-brand-bright">
          <Users className="h-4 w-4" /> Users
        </Link>
        <Link href="/admin/deposits" className="adm-action border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
          <ArrowDownToLine className="h-4 w-4" /> Deposits
          {pendingDeposits > 0 && (
            <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">{pendingDeposits}</span>
          )}
        </Link>
        <Link href="/admin/withdrawals" className="adm-action border-rose-400/25 bg-rose-400/10 text-rose-300">
          <ArrowUpFromLine className="h-4 w-4" /> Withdrawals
          {pendingWithdrawals > 0 && (
            <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">{pendingWithdrawals}</span>
          )}
        </Link>
        <Link href="/admin/plans" className="adm-action border-amber-400/25 bg-amber-400/10 text-amber-300">
          <TrendingUp className="h-4 w-4" /> Investments
        </Link>
        <Link href="/admin/trading" className="adm-action border-violet-400/25 bg-violet-400/10 text-violet-300">
          <Activity className="h-4 w-4" /> Trades
        </Link>
        <Link href="/admin/transactions" className="adm-action border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
          <CreditCard className="h-4 w-4" /> Transactions
        </Link>
      </div>

      {/* Trading + Transaction history */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] xl:gap-5">
        <AdmCard tone="violet">
          <div className="flex items-center justify-between gap-3">
            <CardPill className="border-violet-400/25 bg-violet-400/10 text-violet-300">Trading</CardPill>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" /> Live data
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between px-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
            <span>Module</span>
            <span>Equity</span>
          </div>
          <div className="mt-2 space-y-2">
            {tradingRows.map((m) => (
              <div
                key={`${m.name}-${m.tag}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.022] px-4 py-3.5"
                style={{ borderLeft: `2px solid ${m.color}` }}
              >
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: m.color }}>
                    {m.name}
                  </p>
                  <p
                    className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em]"
                    style={{ color: m.tagColor }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.tagColor }} /> {m.tag}
                  </p>
                </div>
                <p className={`font-mono text-sm font-bold num ${m.value === 0 ? "text-slate-400" : "text-white"}`}>
                  {money(m.value)}
                </p>
              </div>
            ))}
          </div>
        </AdmCard>

        <AdminTransactionChart data={chartData} />
      </div>

      {/* Module cards + Equity breakdown */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)] xl:gap-5">
        <div className="order-2 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-3 sm:gap-5 xl:order-1">
          <ModuleCard
            title="Stocks"
            icon={Hash}
            accent={{ ring: "border-violet-400/25 bg-violet-400/10", text: "text-violet-300" }}
            positions={stockPositions}
          />
          <ModuleCard
            title="ETFs"
            icon={BarChart3}
            accent={{ ring: "border-pink-400/25 bg-pink-400/10", text: "text-pink-300" }}
            positions={etfPositions}
          />
          <ModuleCard
            title="Bonds"
            icon={FileText}
            accent={{ ring: "border-slate-400/25 bg-slate-400/10", text: "text-slate-300" }}
            positions={bondPositions}
          />
        </div>
        <AdminEquityDonut className="order-1 self-start xl:order-2" total={totalEquity} segments={equitySegments} />
      </div>

      {/* Recent activity tables */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2 xl:gap-5">
        <RecentTable
          title="Recent Deposits"
          count={deposits.length}
          href="/admin/deposits"
          tone="green"
          headers={["#", "User", "Amount", "Method"]}
          minWidth={420}
          rows={deposits.map((d) => [
            `#${d.id}`,
            d.user_name,
            <span key="amt" className="font-mono text-white">{money(d.amount)}</span>,
            depLabels[d.method] ?? d.method.toUpperCase(),
          ])}
        />

        <RecentTable
          title="Recent Withdrawals"
          count={withdrawals.length}
          href="/admin/withdrawals"
          tone="pink"
          headers={["#", "User", "Amount", "Status"]}
          minWidth={420}
          rows={withdrawals.map((w) => [
            `#${w.id}`,
            w.user_name,
            <span key="amt" className="font-mono text-white">{money(w.amount)}</span>,
            <StatusPill key="st" status={w.status} />,
          ])}
        />

        <RecentTable
          title="Recent Investments"
          count={investments.length}
          href="/admin/plans"
          tone="amber"
          headers={["#", "User", "Plan", "Capital"]}
          minWidth={520}
          rows={investments.map((a) => [
            `#${a.id}`,
            a.user_name,
            a.plan_name,
            <span key="cap" className="font-mono text-white">{money(a.capital)}</span>,
          ])}
        />

        <RecentTable
          title="Recent Investment Earnings"
          count={earnings.length}
          href="/admin/plans"
          tone="amber"
          headers={["#", "User", "Inv #", "Amount", "Interest"]}
          minWidth={520}
          rows={earnings.map((h) => [
            `#${h.id}`,
            h.user_name,
            `#${h.activation_id}`,
            <span key="amt" className="font-mono text-white">{money(h.profit)}</span>,
            <span key="pct" className="font-mono text-emerald-300">{Number(h.profit_percent).toFixed(2)}%</span>,
          ])}
        />

        <RecentTable
          title="Recent Transactions"
          count={transactions.length}
          href="/admin/transactions"
          tone="cyan"
          headers={["#", "User", "Type", "Amount"]}
          minWidth={420}
          rows={transactions.map((t) => [
            `#${t.id}`,
            t.user_name,
            <span
              key="type"
              className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] ${
                t.type === "credit"
                  ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                  : "border-rose-400/25 bg-rose-400/10 text-rose-300"
              }`}
            >
              {t.type}
            </span>,
            <span key="amt" className="font-mono text-white">{money(t.amount)}</span>,
          ])}
        />

        <RecentTable
          title="Recent Futures Orders"
          count={futuresOrders.length}
          href="/admin/trade-portfolio"
          tone="violet"
          headers={["#", "User", "Ticker", "Side", "Size", "Price"]}
          minWidth={560}
          rows={futuresOrders.map((p) => [
            `#${p.id}`,
            p.user_name,
            p.symbol,
            <SideBadge key="side" side={p.side} />,
            <span key="size" className="font-mono">{Number(p.qty).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>,
            <span key="price" className="font-mono">{priceStr(p.entry_price, 2)}</span>,
          ])}
        />

        <RecentTable
          title="Recent Forex Orders · Live"
          count={forexOrders.length}
          href="/admin/trade-portfolio"
          tone="cyan"
          headers={["#", "User", "Pair", "Side", "Size", "Price"]}
          minWidth={560}
          rows={forexOrders.map((t) => [
            `#${t.id}`,
            t.user_name,
            t.symbol,
            <SideBadge key="side" side={t.side} />,
            <span key="size" className="font-mono">{money(t.amount)}</span>,
            <span key="price" className="font-mono">{priceStr(t.entry_price, 4)}</span>,
          ])}
        />

        <RecentTable
          title="Recent Forex Orders · Demo"
          count={0}
          href="/admin/trade-portfolio"
          tone="slate"
          headers={["#", "User", "Pair", "Side", "Size", "Price"]}
          minWidth={560}
          rows={[]}
        />

        <RecentTable
          title="Recent Margin Orders"
          count={marginOrders.length}
          href="/admin/trade-portfolio"
          tone="amber"
          headers={["#", "User", "Ticker", "Side", "Size", "Price"]}
          minWidth={560}
          rows={marginOrders.map((p) => [
            `#${p.id}`,
            p.user_name,
            p.symbol,
            <SideBadge key="side" side={p.side} />,
            <span key="size" className="font-mono">{Number(p.qty).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>,
            <span key="price" className="font-mono">{priceStr(p.entry_price, 2)}</span>,
          ])}
        />

        <RecentTable
          title="Recent Stock Transactions"
          count={stockPositions.length}
          href="/admin/trade-portfolio"
          tone="violet"
          headers={["#", "User", "Ticker", "Type", "Shares", "Amount"]}
          minWidth={600}
          rows={stockPositions.slice(0, 10).map((p) => [
            `#${p.id}`,
            p.user_name,
            p.symbol,
            <SideBadge key="side" side={p.side} />,
            <span key="shares" className="font-mono">{Number(p.qty).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>,
            <span key="amt" className="font-mono text-white">{money(Number(p.qty) * Number(p.entry_price))}</span>,
          ])}
        />

        <RecentTable
          title="Recent ETF Transactions"
          count={etfPositions.length}
          href="/admin/trade-portfolio"
          tone="pink"
          headers={["#", "User", "Ticker", "Type", "Shares", "Amount"]}
          minWidth={600}
          rows={etfPositions.slice(0, 10).map((p) => [
            `#${p.id}`,
            p.user_name,
            p.symbol,
            <SideBadge key="side" side={p.side} />,
            <span key="shares" className="font-mono">{Number(p.qty).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>,
            <span key="amt" className="font-mono text-white">{money(Number(p.qty) * Number(p.entry_price))}</span>,
          ])}
        />
      </div>
    </div>
  );
}
