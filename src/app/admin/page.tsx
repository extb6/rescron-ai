import Link from "next/link";
import { ArrowLeftRight, Bot, Check, CircleDollarSign, Clock, Gift, Mail, Megaphone, ShieldCheck, SlidersHorizontal, Users, Wallet, X } from "lucide-react";
import { sql } from "@/lib/db";
import { money, dateTime, statusColor, statusLabel } from "@/lib/format";
import { methodLabel } from "@/lib/market";
import { getReferralLevels } from "@/lib/bonuses";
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
              min::float8 AS min, max::float8 AS max, duration, duration_type, status, color, logo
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

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Operations</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-400">Approve payouts, manage bots and monitor platform activity.</p>
      </div>

      <section className="neon-card relative overflow-hidden border-brand/25 bg-gradient-to-br from-brand/15 via-ink-900 to-ink-900 p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-bright">Admin treasury</p>
            <p className="mt-2 font-mono text-3xl font-bold text-white num sm:text-4xl">{money(Number(stats.balance))}</p>
            <p className="mt-1 text-xs text-slate-400">
              Available balance across all accounts · {stats.pending_dep + stats.pending_wdr} pending approvals
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { href: "/admin#deposits", label: "Approve deposits", icon: Check, badge: stats.pending_dep },
              { href: "/admin#withdrawals", label: "Approve payouts", icon: Wallet, badge: stats.pending_wdr },
              { href: "/admin/trading", label: "Trading desk", icon: SlidersHorizontal },
              { href: "/admin/users", label: "Manage users", icon: Users },
              { href: "/admin/notifications", label: "Broadcast", icon: Megaphone },
              { href: "/admin/controls", label: "User-end controls", icon: ShieldCheck },
              { href: "/admin/plans", label: "Plans", icon: SlidersHorizontal },
              { href: "/admin/bonuses", label: "Bonuses", icon: Gift },
              { href: "/admin/referrals", label: "Referral levels", icon: Users },
              { href: "/admin/transfers", label: "Transfers", icon: ArrowLeftRight },
              { href: "/admin/emails", label: "Email flow", icon: Mail },
            ].map((a) => (
              <Link key={a.label} href={a.href} className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-ink-950/70 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-brand/50 hover:text-white">
                <a.icon className="h-3.5 w-3.5 text-brand-bright" />
                {a.label}
                {a.badge ? <span className="rounded-full bg-neon-amber/20 px-1.5 font-mono text-[10px] text-neon-amber">{a.badge}</span> : null}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Users", value: String(stats.users), icon: Users, accent: "text-neon-cyan" },
          { label: "Total balances", value: money(Number(stats.balance)), icon: CircleDollarSign, accent: "text-neon-lime" },
          { label: "Pending deposits", value: String(stats.pending_dep), icon: Clock, accent: "text-neon-amber" },
          { label: "Pending withdrawals", value: String(stats.pending_wdr), icon: Wallet, accent: "text-neon-pink" },
          { label: "Active bot positions", value: String(stats.active_bots), icon: Bot, accent: "text-neon-violet" },
        ].map((s) => (
          <div key={s.label} className="neon-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{s.label}</p>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <section id="deposits" className="neon-card">
          <h2 className="text-sm font-semibold text-white">Pending deposits</h2>
          {pendingDeposits.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No deposits awaiting review.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {pendingDeposits.map((d) => (
                <div key={d.id} className="rounded-xl border border-neon-amber/25 bg-neon-amber/5 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{d.ref} · {d.user_email}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {money(d.amount)} <span className="font-normal text-slate-400">· {methodLabel(d.method)}</span>
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{d.address}</p>
                    </div>
                    <div className="w-full space-y-2">
                      <input
                        name="note"
                        form={`dep-${d.id}`}
                        placeholder="Review note (shown as the transaction description, e.g. Deposit)"
                        className="input py-2 text-xs"
                      />
                      <div className="flex flex-wrap gap-2">
                        <form id={`dep-${d.id}`} action={approveDepositAction}>
                          <input type="hidden" name="id" value={d.id} />
                          <button type="submit" className="btn-primary px-3 py-2 text-xs">
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                        </form>
                        <form action={rejectDepositAction}>
                          <input type="hidden" name="id" value={d.id} />
                          <button type="submit" className="btn-danger px-3 py-2 text-xs">
                            <X className="h-3.5 w-3.5" /> Decline
                          </button>
                        </form>
                        <form action={cancelDepositAdminAction}>
                          <input type="hidden" name="id" value={d.id} />
                          <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="withdrawals" className="neon-card">
          <h2 className="text-sm font-semibold text-white">Pending withdrawals</h2>
          {pendingWithdrawals.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No withdrawals awaiting review.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {pendingWithdrawals.map((w) => (
                <div key={w.id} className="rounded-xl border border-neon-pink/25 bg-neon-pink/5 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{w.ref} · {w.user_email}</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {money(w.amount)} <span className="font-normal text-slate-400">· {methodLabel(w.method)} · fee {money(w.fee)}</span>
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-slate-500">{w.address}</p>
                    </div>
                    <div className="w-full space-y-2">
                      <input
                        name="note"
                        form={`wdr-${w.id}`}
                        placeholder="Review note (visible in email, e.g. Approved)"
                        className="input py-2 text-xs"
                      />
                      <div className="flex flex-wrap gap-2">
                        <form id={`wdr-${w.id}`} action={approveWithdrawalAction}>
                          <input type="hidden" name="id" value={w.id} />
                          <button type="submit" className="btn-primary px-3 py-2 text-xs">
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                        </form>
                        <form action={rejectWithdrawalAction}>
                          <input type="hidden" name="id" value={w.id} />
                          <button type="submit" className="btn-danger px-3 py-2 text-xs">
                            <X className="h-3.5 w-3.5" /> Decline
                          </button>
                        </form>
                        <form action={cancelWithdrawalAdminAction}>
                          <input type="hidden" name="id" value={w.id} />
                          <button type="submit" className="btn-ghost px-3 py-2 text-xs">Cancel</button>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="neon-card min-w-0 overflow-hidden">
          <h2 className="text-sm font-semibold text-white">AI bots</h2>
          <div className="mt-4 overflow-x-auto no-scrollbar">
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
                    <td className="py-3"><span className="badge border-brand/30 bg-brand/10 text-brand-bright">L{(b as BotType & { required_referral_level?: number }).required_referral_level ?? 0}</span></td>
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
        </section>

        <section className="neon-card min-w-0 overflow-hidden">
          <h2 className="text-sm font-semibold text-white">Recent users</h2>
          <div className="mt-4 overflow-x-auto no-scrollbar">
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
        </section>
      </div>

      <section className="neon-card min-w-0 overflow-hidden">
        <h2 className="text-sm font-semibold text-white">Latest deposits &amp; withdrawals</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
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
      </section>
    </div>
  );
}
