import { Bot as BotIcon, Check, Clock, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, pct, statusColor } from "@/lib/format";
import { daysRemaining, progressPct } from "@/lib/profit";
import { getUserReferralLevel } from "@/lib/bonuses";
import { ActivateBotForm } from "@/components/app/ActivateBotForm";
import type { Bot, Activation } from "@/lib/types";

export const metadata = { title: "AI Bots" };
export const dynamic = "force-dynamic";

export default async function BotsPage() {
  const user = await requireUser();
  const controls = await getControls();

  const [botsRes, actsRes, histRes, levelInfo] = await Promise.all([
    sql<Bot>(
      `SELECT id, name, slug, tagline, daily_min::float8 AS daily_min, daily_max::float8 AS daily_max,
              min::float8 AS min, max::float8 AS max, duration, duration_type, status, color, logo,
              required_referral_level
       FROM bots WHERE status = TRUE ORDER BY id ASC`,
    ),
    sql<Activation>(
      `SELECT a.id, a.user_id, a.bot_id, a.capital::float8 AS capital, a.balance::float8 AS balance,
              a.profit::float8 AS profit, a.expires_at, a.status, a.last_accrued_at, a.created_at,
              b.name AS bot_name, b.color AS bot_color
       FROM bot_activations a JOIN bots b ON b.id = a.bot_id
       WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
      [user.id],
    ),
    sql<{ id: number; bot_name: string; profit: number; profit_percent: number; created_at: string }>(
      `SELECT h.id, b.name AS bot_name, h.profit::float8 AS profit, h.profit_percent::float8 AS profit_percent, h.created_at
       FROM bot_histories h JOIN bots b ON b.id = h.bot_id
       WHERE h.user_id = $1 ORDER BY h.id DESC LIMIT 12`,
      [user.id],
    ),
    getUserReferralLevel(user.id),
  ]);

  const bots = botsRes.rows;
  const activations = actsRes.rows;
  const histories = histRes.rows;
  const totalProfit = activations.reduce((s, a) => s + a.profit, 0);

  return (
    <div className="space-y-8">
      {!controls.bots_enabled && <PausedNotice feature="AI portfolio activations" />}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">AI Portfolios</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">My AI Bots</h1>
          <p className="mt-1 text-sm text-slate-400">
            Allocate capital to a bot and let the engine trade for you. Capital returns at cycle end.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Balance</p>
            <p className="font-mono text-lg font-bold text-white">{money(user.balance)}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500">Bot profit</p>
            <p className="font-mono text-lg font-bold text-neon-lime">{money(totalProfit)}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {bots.map((bot) => {
          const accent =
            bot.color === "cyan"
              ? { text: "text-neon-cyan", ring: "border-neon-cyan/30", bar: "from-neon-cyan to-neon-lime" }
              : bot.color === "amber"
                ? { text: "text-neon-amber", ring: "border-neon-amber/30", bar: "from-neon-amber to-neon-pink" }
                : { text: "text-neon-violet", ring: "border-neon-violet/30", bar: "from-neon-violet to-neon-cyan" };
          return (
            <div key={bot.id} className={`neon-card ${accent.ring}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-black/50 ${accent.ring} ${accent.text}`}>
                    {bot.logo ? <img src={bot.logo} alt="" className="h-9 w-9 object-contain" /> : <BotIcon className="h-5 w-5" />}
                  </span>
                  <div>
                    <h2 className="font-semibold text-white">{bot.name}</h2>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      {bot.duration} {bot.duration_type} · L{bot.required_referral_level ?? 0}
                    </p>
                  </div>
                </div>
                <span className={`font-mono text-sm font-bold ${accent.text}`}>
                  {bot.daily_min}–{bot.daily_max}%
                </span>
              </div>
              <p className="mt-4 min-h-[40px] text-sm leading-relaxed text-slate-400">{bot.tagline}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full w-2/3 rounded-full bg-gradient-to-r ${accent.bar}`} />
              </div>
              <ul className="mt-5 space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-neon-lime" /> Daily profit credited automatically</li>
                <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-neon-lime" /> Full capital returned at cycle end</li>
              </ul>
              <ActivateBotForm bot={bot} balance={user.balance} userLevel={levelInfo.current?.level ?? 0} />
            </div>
          );
        })}
      </div>

      <div className="neon-card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Your positions</h2>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">{activations.length} total</span>
        </div>
        {activations.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">You have not activated any bots yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {activations.map((a) => {
              const active = a.status === "active";
              return (
                <div key={a.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">{a.bot_name}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        #{a.id} · {a.bot_name}
                      </p>
                    </div>
                    <span className={`badge ${statusColor(a.status)}`}>{a.status}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <p className="font-mono text-sm font-semibold text-white">{money(a.capital)}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Capital</p>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <p className="font-mono text-sm font-semibold text-neon-lime">+{money(a.profit)}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Profit</p>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <p className="font-mono text-sm font-semibold text-white">
                        {active ? `${daysRemaining(a.expires_at)}d` : "—"}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Remaining</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${active ? "bg-gradient-to-r from-neon-violet to-neon-cyan" : "bg-neon-lime/60"}`}
                      style={{ width: `${active ? progressPct(a.created_at, a.expires_at) : 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="neon-card">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-neon-lime" /> Profit history
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Latest payouts</span>
        </div>
        {histories.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">Daily profits will appear here once your bots start trading.</p>
        ) : (
          <div className="mt-4 overflow-x-auto no-scrollbar">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <th className="py-2.5 font-medium">Bot</th>
                  <th className="py-2.5 text-right font-medium">Return</th>
                  <th className="py-2.5 text-right font-medium">Profit</th>
                </tr>
              </thead>
              <tbody>
                {histories.map((h) => (
                  <tr key={h.id} className="border-b border-white/[0.04] last:border-0">
                    <td className="py-3 text-slate-200">{h.bot_name}</td>
                    <td className="py-3 text-right font-mono text-xs text-neon-cyan">{pct(h.profit_percent)}</td>
                    <td className="py-3 text-right font-mono font-semibold text-neon-lime">+{money(h.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
