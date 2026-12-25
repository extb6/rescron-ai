import { headers } from "next/headers";
import Link from "next/link";
import { Check, Gift, ListChecks, Lock, Share2, Sparkles, Trophy, Users, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { getSettings } from "@/lib/settings";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, statusLabel } from "@/lib/format";
import { CopyButton } from "@/components/app/CopyButton";
import { getBonusSummary, getUserReferralLevel } from "@/lib/bonuses";
import { getTaskBoard, syncTaskUnlocks } from "@/lib/loyalty";
import { settleBonusesFormAction, syncReferralLevelAction } from "@/app/actions/rewards";
import { SubmitButton } from "@/components/app/SubmitButton";

export const metadata = { title: "Referrals" };
export const dynamic = "force-dynamic";

type Member = { id: number; name: string; username: string; referral_code: string; referred_by: number | null };
type Reward = { id: number; title: string; description: string; amount: number; status: string };

export default async function ReferralsPage() {
  const user = await requireUser();
  const controls = await getControls();
  const settings = await getSettings();
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/register?ref=${user.referral_code}`;

  // Auto-unlock any loyalty level whose missions are complete.
  await syncTaskUnlocks(user.id).catch(() => {});
  const [allUsers, rewardsRes, levelInfo, summary, taskBoard] = await Promise.all([
    sql<Member>("SELECT id, name, username, referral_code, referred_by FROM users ORDER BY id ASC"),
    sql<Reward>(
      `SELECT id, title, description, amount::float8 AS amount, status
       FROM bonus_rewards WHERE user_id = $1 AND category IN ('referral','level')
       ORDER BY CASE WHEN status = 'available' THEN 0 ELSE 1 END, id DESC`,
      [user.id],
    ),
    getUserReferralLevel(user.id),
    getBonusSummary(user.id),
    getTaskBoard(user.id),
  ]);

  const direct = allUsers.rows.filter((u) => u.referred_by === user.id);
  const directIds = new Set(direct.map((u) => u.id));
  const secondLevel = allUsers.rows.filter((u) => u.referred_by && directIds.has(u.referred_by));
  const thirdLevel = allUsers.rows.filter((u) => u.referred_by && secondLevel.some((s) => s.id === u.referred_by));
  const rewards = rewardsRes.rows;
  const availableReferral = rewards.filter((r) => r.status === "available");
  const totalAvailable = availableReferral.reduce((s, r) => s + r.amount, 0);
  const pct = settings.referral_pct || "5";
  const next = levelInfo.next;
  const progress = next
    ? Math.min(100, Math.round((levelInfo.count / Math.max(1, next.min_referrals)) * 100))
    : 100;

  return (
    <div className="space-y-6">
      {!controls.referrals_enabled && <PausedNotice feature="Referral invitations" />}
      <div className="neon-card overflow-hidden">
        <div className="relative border-b border-white/10 bg-gradient-to-r from-neon-violet/10 via-ink-900 to-brand/10 p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                <Share2 className="h-4 w-4 text-neon-cyan" /> Your referral link
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <code className="max-w-full truncate rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 font-mono text-xs text-neon-cyan sm:text-sm">
                  {link}
                </code>
                <CopyButton value={link} label="Copy link" />
              </div>
              <p className="mt-3 font-mono text-[11px] text-slate-500">
                Referral code: <span className="text-neon-violet">{user.referral_code}</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Direct invites", String(levelInfo.count)],
                ["Current level", `L${levelInfo.current?.level ?? 0}`],
                ["Referral earned", money(summary.referralEarned)],
                ["Available", money(totalAvailable)],
              ].map(([l, v]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-center">
                  <p className="font-mono text-lg font-bold text-white num">{v}</p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-widest text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Trophy className="h-4 w-4 text-neon-amber" />
              {levelInfo.current ? `Level ${levelInfo.current.level} · ${levelInfo.current.name}` : "Start your referral climb"}
            </p>
            <p className="font-mono text-xs text-slate-400">
              {next ? `${levelInfo.count} / ${next.min_referrals} to ${next.name}` : "Top level reached"}
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-brand via-neon-violet to-neon-lime" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {levelInfo.levels.map((l) => {
              const unlocked = levelInfo.level >= l.level;
              return (
                <div
                  key={l.id}
                  className={`rounded-xl border p-3.5 ${unlocked ? "border-neon-lime/30 bg-neon-lime/[0.06]" : "border-white/10 bg-black/30"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-white">L{l.level}</span>
                    {unlocked ? <Check className="h-3.5 w-3.5 text-neon-lime" /> : <Lock className="h-3.5 w-3.5 text-slate-500" />}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-white">{l.name}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">{l.min_referrals}+ referrals · or missions / plan unlock</p>
                  <p className="mt-2 text-[11px] font-semibold text-neon-violet">{l.bonus_name || `${l.name} level bonus`}</p>
                  <p className="font-mono text-sm font-bold text-neon-lime">{money(l.bonus_amount)}</p>
                  {l.description && <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{l.description}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {taskBoard.length > 0 && (
        <section className="neon-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <ListChecks className="h-4 w-4 text-neon-cyan" /> Loyalty missions
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Complete every mission on a level to unlock it and claim its loyalty bonus. Higher levels bring tougher missions.
              </p>
            </div>
            <span className="badge border-neon-violet/30 bg-neon-violet/10 text-[10px] text-neon-violet">
              <Sparkles className="mr-1 inline h-3 w-3" /> Plans can also unlock levels instantly
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {taskBoard.map((board) => {
              const meta = levelInfo.levels.find((l) => l.level === board.level);
              const unlocked = levelInfo.level >= board.level;
              const bonusName = meta?.bonus_name || (meta ? `${meta.name} level bonus` : "");
              return (
                <div
                  key={board.level}
                  className={`rounded-2xl border p-4 ${
                    unlocked
                      ? "border-neon-lime/30 bg-neon-lime/[0.05]"
                      : board.completed
                        ? "border-neon-violet/30 bg-neon-violet/[0.05]"
                        : "border-white/10 bg-black/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] font-bold text-white">LEVEL {board.level}{meta ? ` · ${meta.name}` : ""}</p>
                      {bonusName && (
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-neon-violet">
                          <Gift className="h-3.5 w-3.5" /> {bonusName}
                          {meta && meta.bonus_amount > 0 && <span className="font-mono text-neon-lime">+{money(meta.bonus_amount)}</span>}
                        </p>
                      )}
                    </div>
                    <span className={`badge shrink-0 ${unlocked ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : board.completed ? "border-neon-violet/30 bg-neon-violet/10 text-neon-violet" : "border-white/10 bg-white/5 text-slate-400"}`}>
                      {unlocked ? "Unlocked" : board.completed ? "Ready" : "In progress"}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {board.tasks.map((t) => (
                      <div key={t.id}>
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-[11px] font-medium ${t.completed ? "text-neon-lime" : "text-slate-200"}`}>
                            {t.completed && <Check className="mr-1 inline h-3 w-3" />}
                            {t.title}
                          </p>
                          <span className="shrink-0 font-mono text-[10px] text-slate-500">
                            {t.valueLabel} / {t.targetLabel}
                          </span>
                        </div>
                        {t.description && <p className="mt-0.5 text-[10px] text-slate-500">{t.description}</p>}
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full ${t.completed ? "bg-neon-lime" : "bg-gradient-to-r from-brand to-neon-violet"}`}
                            style={{ width: `${t.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)]">
        <section className="neon-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Users className="h-4 w-4 text-brand-bright" /> Referral level tree</h2>
            <form action={syncReferralLevelAction}>
              <SubmitButton className="btn-ghost px-3 py-1.5 text-[11px]" pendingText="Checking…">Refresh levels</SubmitButton>
            </form>
          </div>
          {direct.length === 0 && secondLevel.length === 0 ? (
            <div className="mt-8 flex flex-col items-center text-center">
              <Users className="h-8 w-8 text-slate-600" />
              <p className="mt-3 text-sm text-slate-400">Your tree is empty.</p>
              <p className="mt-1 text-xs text-slate-500">Share your link to invite your first trader.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Level 1 — Direct invites ({direct.length})</p>
              {direct.map((d) => {
                const children = secondLevel.filter((s) => s.referred_by === d.id);
                return (
                  <div key={d.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neon-violet/20 text-xs font-bold text-white">
                        {d.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm text-white">{d.name}</p>
                        <p className="font-mono text-[11px] text-slate-500">@{d.username} · {d.referral_code}</p>
                      </div>
                      <span className="ml-auto badge border-brand/30 bg-brand/10 text-brand-bright">L1</span>
                    </div>
                    {children.length > 0 && (
                      <div className="ml-4 mt-3 space-y-2 border-l border-white/10 pl-4">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Level 2 — Their invites ({children.length})</p>
                        {children.map((c) => {
                          const grandchildren = thirdLevel.filter((t) => t.referred_by === c.id);
                          return (
                            <div key={c.id} className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="text-slate-200">{c.name} <span className="font-mono text-slate-500">@{c.username}</span></span>
                                <span className="badge border-white/10 bg-white/5 text-slate-400">L2</span>
                              </div>
                              {grandchildren.length > 0 && (
                                <div className="ml-3 mt-2 space-y-1 border-l border-white/10 pl-3">
                                  {grandchildren.map((g) => (
                                    <p key={g.id} className="text-[11px] text-slate-500">
                                      L3 · {g.name} <span className="font-mono">@{g.username}</span>
                                    </p>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="neon-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Gift className="h-4 w-4 text-neon-lime" /> Referral earnings</h2>
            <span className="font-mono text-xs text-neon-lime">{money(summary.referralEarned)} total</span>
          </div>
          {totalAvailable > 0 && (
            <form action={settleBonusesFormAction} className="mt-4 rounded-xl border border-neon-lime/25 bg-neon-lime/[0.06] p-4">
              <input type="hidden" name="scope" value="referral" />
              <p className="text-xs font-semibold text-white">{money(totalAvailable)} ready to transfer</p>
              <p className="mt-1 text-[11px] text-slate-400">Move your referral earnings into your available balance anytime.</p>
              <SubmitButton className="btn-primary mt-3 w-full" pendingText="Transferring…">
                <Wallet className="h-3.5 w-3.5" /> Transfer to available balance
              </SubmitButton>
            </form>
          )}
          {rewards.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No referral earnings yet. Earn {pct}% when your invitees&apos; first deposit is approved.</p>
          ) : (
            <div className="mt-4 divide-y divide-white/5">
              {rewards.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-slate-200">{r.title}</p>
                    <p className="truncate text-[11px] text-slate-500">{r.description}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-neon-lime">+{money(r.amount)}</span>
                    <span className={`badge ${r.status === "available" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-white/10 bg-white/5 text-slate-400"}`}>
                      {statusLabel(r.status)}
                    </span>
                    {r.status === "available" && (
                      <form action={settleBonusesFormAction}>
                        <input type="hidden" name="reward_ids" value={String(r.id)} />
                        <SubmitButton className="btn-ghost px-2.5 py-1 text-[10px]" pendingText="…">Transfer</SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-5 text-center text-[11px] text-slate-500">
            View all bonuses on the <Link href="/app/bonuses" className="text-brand-bright hover:underline">Bonus overview</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
