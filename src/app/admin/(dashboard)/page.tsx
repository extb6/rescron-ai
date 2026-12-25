import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Bot,
  CandlestickChart,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock,
  CreditCard,
  Gift,
  Mail,
  Megaphone,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { sql } from "@/lib/db";
import { money, dateTime, statusColor, statusLabel } from "@/lib/format";
import { getReferralLevels } from "@/lib/bonuses";
import { paymentMethodLabel } from "@/lib/payment-methods";
import {
  approveDepositAction,
  approveWithdrawalAction,
  cancelDepositAdminAction,
  cancelWithdrawalAdminAction,
  rejectDepositAction,
  rejectWithdrawalAction,
  toggleBotAction,
} from "@/app/actions/admin";
import { BotForm } from "@/components/admin/BotForm";
import { EmptyState, PageHeader, Panel, StatTile } from "@/components/ui/DashboardUI";
import type { Bot as BotType, Deposit, Withdrawal } from "@/lib/types";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [statsRes, depositsRes, withdrawalsRes, usersRes, botsRes, levels] = await Promise.all([
    sql<{ users: number; balance: string; pending_dep: number; pending_wdr: number; active_bots: number }>(
      `SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COALESCE(SUM(balance),0)::text FROM users) AS balance,
        (SELECT COUNT(*)::int FROM deposits WHERE status = 'pending') AS pending_dep,
        (SELECT COUNT(*)::int FROM withdrawals WHERE status = 'pending') AS pending_wdr,
        (SELECT COUNT(*)::int FROM bot_activations WHERE status = 'active') AS active_bots`,
    ),
    sql<Deposit>(
      `SELECT d.id, d.user_id, d.ref, d.method, d.amount::float8 AS amount, d.fee::float8 AS fee, d.status, d.address, d.created_at,
              u.email AS user_email, u.name AS user_name
       FROM deposits d JOIN users u ON u.id = d.user_id ORDER BY d.created_at DESC LIMIT 30`,
    ),
    sql<Withdrawal>(
      `SELECT w.id, w.user_id, w.ref, w.method, w.address, w.amount::float8 AS amount, w.fee::float8 AS fee, w.status, w.created_at,
              u.email AS user_email, u.name AS user_name
       FROM withdrawals w JOIN users u ON u.id = w.user_id ORDER BY w.created_at DESC LIMIT 30`,
    ),
    sql<{ id: number; name: string; username: string; email: string; role: string; balance: number; kyc_status: string; created_at: string }>(
      `SELECT id, name, username, email, role, balance::float8 AS balance, kyc_status, created_at
       FROM users ORDER BY created_at DESC LIMIT 30`,
    ),
    sql<BotType>(
      `SELECT id, name, slug, tagline, daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              min::float8 AS min, max::float8 AS max, duration, duration_type, status, color, logo, unlock_level
       FROM bots ORDER BY id ASC`,
    ),
    getReferralLevels(),
  ]);

  const stats = statsRes.rows[0];
  const deposits = depositsRes.rows;
  const withdrawals = withdrawalsRes.rows;
  const users = usersRes.rows;
  const bots = botsRes.rows;
  const pendingDeposits = deposits.filter((d) => d.status === "pending");
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending");
  const depLabels: Record<string, string> = Object.fromEntries(
    await Promise.all(deposits.map(async (d) => [d.method, await paymentMethodLabel("deposit", d.method)])),
  );
  const wdrLabels: Record<string, string> = Object.fromEntries(
    await Promise.all(withdrawals.map(async (w) => [w.method, await paymentMethodLabel("withdrawal", w.method)])),
  );

  const quickLinks = [
    { href: "/admin/deposits", label: "Deposit methods", icon: CreditCard, badge: stats.pending_dep },
    { href: "/admin/withdrawals", label: "Withdrawal methods", icon: Wallet, badge: stats.pending_wdr },
    { href: "/admin/users", label: "Manage users", icon: Users },
    { href: "/admin/plans", label: "Plans & bots", icon: SlidersHorizontal },
    { href: "/admin/bonuses", label: "Bonuses", icon: Gift },
    { href: "/admin/referrals", label: "Referral levels", icon: Users },
    { href: "/admin/transfers", label: "Transfers", icon: ArrowLeftRight },
    { href: "/admin/emails", label: "Email flow", icon: Mail },
    { href: "/admin/trading", label: "Trading desk", icon: CandlestickChart },
    { href: "/admin/notifications", label: "Broadcasts", icon: Megaphone },
    { href: "/admin/controls", label: "User-end controls", icon: ShieldCheck },
    { href: "/admin/settings", label: "Fees & limits", icon: SlidersHorizontal },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations command center"
        title="Admin Panel"
        description="Review deposits and payouts, configure payment methods, manage plans and keep a pulse on platform activity."
        actions={
          <>
            <Link href="/admin/deposits" className="btn-ghost px-4 py-2.5 text-xs">
              <CreditCard className="h-3.5 w-3.5" /> Deposit methods
            </Link>
            <Link href="/admin/withdrawals" className="btn-primary px-4 py-2.5 text-xs">
              <Wallet className="h-3.5 w-3.5" /> Withdrawal methods
            </Link>
          </>
        }
      />

      <section className="dash-header relative overflow-hidden rounded-3xl border border-brand/25 p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-bright">Admin treasury</p>
            <p className="mt-2 font-mono text-3xl font-bold text-white num sm:text-4xl">{money(Number(stats.balance))}</p>
            <p className="mt-1 text-xs text-slate-400">
              Available balance across all accounts · {stats.pending_dep + stats.pending_wdr} pending approvals
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/deposits" className="inline-flex items-center gap-1.5 rounded-xl border border-neon-amber/25 bg-neon-amber/10 px-3 py-2 text-xs font-semibold text-neon-amber transition hover:bg-neon-amber/15">
              <Check className="h-3.5 w-3.5" /> Approve deposits {stats.pending_dep ? `(${stats.pending_dep})` : ""}
            </Link>
            <Link href="/admin/withdrawals" className="inline-flex items-center gap-1.5 rounded-xl border border-neon-pink/25 bg-neon-pink/10 px-3 py-2 text-xs font-semibold text-neon-pink transition hover:bg-neon-pink/15">
              <Wallet className="h-3.5 w-3.5" /> Approve payouts {stats.pending_wdr ? `(${stats.pending_wdr})` : ""}
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Users" value={String(stats.users)} icon={Users} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" />
        <StatTile label="Total balances" value={money(Number(stats.balance))} icon={CircleDollarSign} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" />
        <StatTile label="Pending deposits" value={String(stats.pending_dep)} icon={Clock} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" />
        <StatTile label="Pending withdrawals" value={String(stats.pending_wdr)} icon={Wallet} accent="text-neon-pink" ring="border-neon-pink/25 bg-neon-pink/10" />
        <StatTile label="Active bot positions" value={String(stats.active_bots)} icon={Bot} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" />
      </div>

      <Panel title="Operations modules" subtitle="Jump straight to any control surface." icon={SlidersHorizontal}>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {quickLinks.map((a) => (
            <Link key={a.label} href={a.href} className="dash-tile">
              <span className="flex items-center gap-2.5">
                <a.icon className="h-4 w-4 text-brand-bright" />
                <span className="text-xs font-semibold text-slate-200">{a.label}</span>
              </span>
              <span className="flex items-center gap-1.5">
                {a.badge ? <span className="rounded-full bg-neon-amber/20 px-1.5 font-mono text-[10px] text-neon-amber">{a.badge}</span> : null}
                <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
              </span>
            </Link>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Panel
          id="deposits"
          title="Pending deposits"
          subtitle="Approve or decline incoming deposit requests."
          icon={Clock}
          action={<Link href="/admin/deposits" className="text-xs text-neon-cyan hover:underline">Manage methods →</Link>}
        >
          {pendingDeposits.length === 0 ? (
            <EmptyState icon={Check} title="No deposits awaiting review" description="New requests will appear here." />
          ) : (
            <div className="space-y-3">
              {pendingDeposits.map((d) => (
                <div key={d.id} className="rounded-xl border border-neon-amber/25 bg-neon-amber/[0.05] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{d.ref} · {d.user_email}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {money(d.amount)} <span className="font-normal text-slate-400">· {depLabels[d.method] ?? d.method}</span>
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{d.address}</p>
                    </div>
                    <span className="badge border-neon-amber/30 bg-neon-amber/10 text-neon-amber">Pending</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <input name="note" form={`dep-${d.id}`} placeholder="Review note (shown as the credit description)" className="input py-2 text-xs" />
                    <div className="flex flex-wrap gap-2">
                      <form id={`dep-${d.id}`} action={approveDepositAction}>
                        <input type="hidden" name="id" value={d.id} />
                        <button type="submit" className="btn-primary px-3 py-2 text-xs"><Check className="h-3.5 w-3.5" /> Approve</button>
                      </form>
                      <form action={rejectDepositAction}>
                        <input type="hidden" name="id" value={d.id} />
                        <button type="submit" className="btn-danger px-3 py-2 text-xs"><X className="h-3.5 w-3.5" /> Decline</button>
                      </form>
                      <form action={cancelDepositAdminAction}>
                        <input type="hidden" name="id" value={d.id} />
                        <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          id="withdrawals"
          title="Pending withdrawals"
          subtitle="Verify destination details before approving."
          icon={Wallet}
          action={<Link href="/admin/withdrawals" className="text-xs text-neon-cyan hover:underline">Manage methods →</Link>}
        >
          {pendingWithdrawals.length === 0 ? (
            <EmptyState icon={Check} title="No withdrawals awaiting review" description="New payout requests will appear here." />
          ) : (
            <div className="space-y-3">
              {pendingWithdrawals.map((w) => (
                <div key={w.id} className="rounded-xl border border-neon-pink/25 bg-neon-pink/[0.05] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{w.ref} · {w.user_email}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {money(w.amount)} <span className="font-normal text-slate-400">· {wdrLabels[w.method] ?? w.method} · fee {money(w.fee)}</span>
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{w.address}</p>
                    </div>
                    <span className="badge border-neon-pink/30 bg-neon-pink/10 text-neon-pink">Pending</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <input name="note" form={`wdr-${w.id}`} placeholder="Review note (included in confirmation email)" className="input py-2 text-xs" />
                    <div className="flex flex-wrap gap-2">
                      <form id={`wdr-${w.id}`} action={approveWithdrawalAction}>
                        <input type="hidden" name="id" value={w.id} />
                        <button type="submit" className="btn-primary px-3 py-2 text-xs"><Check className="h-3.5 w-3.5" /> Approve</button>
                      </form>
                      <form action={rejectWithdrawalAction}>
                        <input type="hidden" name="id" value={w.id} />
                        <button type="submit" className="btn-danger px-3 py-2 text-xs"><X className="h-3.5 w-3.5" /> Decline</button>
                      </form>
                      <form action={cancelWithdrawalAdminAction}>
                        <input type="hidden" name="id" value={w.id} />
                        <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Panel title="SpotGride Bots" subtitle="Live strategies and referral-level unlock gates." icon={Bot}>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Bot</th>
                  <th className="py-2.5 font-medium">Daily</th>
                  <th className="py-2.5 font-medium">Capital</th>
                  <th className="py-2.5 font-medium">Cycle</th>
                  <th className="py-2.5 font-medium">Unlock</th>
                  <th className="py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bots.map((b) => (
                  <tr key={b.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <img src={b.logo || "/brand/vornex-mark.png"} alt="" className="h-7 w-7 rounded-lg border border-white/10 bg-black/40 object-contain p-0.5" />
                        <div>
                          <p className="font-medium text-white">{b.name}</p>
                          <p className="font-mono text-[10px] text-slate-500">{b.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 font-mono text-xs text-neon-cyan">{b.daily_min}–{b.daily_max}%</td>
                    <td className="py-3 font-mono text-xs text-slate-300">{money(b.min, { compact: true })}–{money(b.max, { compact: true })}</td>
                    <td className="py-3 font-mono text-xs text-slate-400">{b.duration}d</td>
                    <td className="py-3">
                      {(b.unlock_level ?? 0) > 0 ? (
                        <span className="badge border-neon-violet/30 bg-neon-violet/10 text-neon-violet">Unlocks L{b.unlock_level}</span>
                      ) : (
                        <span className="badge border-white/10 bg-white/5 text-slate-400">Open</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <form action={toggleBotAction}>
                        <input type="hidden" name="id" value={b.id} />
                        <button type="submit" className={`badge ${b.status ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-white/10 bg-white/5 text-slate-400"}`}>
                          {b.status ? "Active · pause" : "Paused · enable"}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 border-t border-white/5 pt-5">
            <h3 className="text-sm font-semibold text-white">Create new bot</h3>
            <div className="mt-3">
              <BotForm levels={levels.map((l) => ({ level: l.level, name: l.name }))} />
            </div>
          </div>
        </Panel>

        <Panel title="Recent users" subtitle="Latest registered accounts." icon={Users}>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">User</th>
                  <th className="py-2.5 font-medium">Role</th>
                  <th className="py-2.5 text-right font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3">
                      <p className="font-medium text-white">{u.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3">
                      <span className={`badge ${u.role === "admin" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-300"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-neon-lime">{money(u.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Latest deposits &amp; withdrawals" subtitle="Most recent wallet activity across the platform." icon={ArrowUpRight}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-x-auto no-scrollbar">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Deposits</p>
            <table className="w-full min-w-[420px] text-left text-xs">
              <tbody>
                {deposits.slice(0, 8).map((d) => (
                  <tr key={d.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-2.5 text-slate-300">{d.user_email}</td>
                    <td className="py-2.5 font-mono text-slate-400">{money(d.amount)}</td>
                    <td className="py-2.5 text-right"><span className={`badge ${statusColor(d.status)}`}>{statusLabel(d.status)}</span></td>
                    <td className="py-2.5 text-right font-mono text-[10px] text-slate-500">{dateTime(d.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto no-scrollbar">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Withdrawals</p>
            <table className="w-full min-w-[420px] text-left text-xs">
              <tbody>
                {withdrawals.slice(0, 8).map((w) => (
                  <tr key={w.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-2.5 text-slate-300">{w.user_email}</td>
                    <td className="py-2.5 font-mono text-slate-400">{money(w.amount)}</td>
                    <td className="py-2.5 text-right"><span className={`badge ${statusColor(w.status)}`}>{statusLabel(w.status)}</span></td>
                    <td className="py-2.5 text-right font-mono text-[10px] text-slate-500">{dateTime(w.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Panel>
    </div>
  );
}
