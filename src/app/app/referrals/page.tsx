import { headers } from "next/headers";
import { Gift, Share2, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getControls } from "@/lib/controls";
import { PausedNotice } from "@/components/app/PausedNotice";
import { sql } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import { CopyButton } from "@/components/app/CopyButton";

export const metadata = { title: "Referrals" };
export const dynamic = "force-dynamic";

export default async function ReferralsPage() {
  const user = await requireUser();
  const controls = await getControls();
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const link = `${proto}://${host}/register?ref=${user.referral_code}`;

  const [referredRes, earnRes] = await Promise.all([
    sql<{ id: number; name: string; username: string; created_at: string }>(
      "SELECT id, name, username, created_at FROM users WHERE referred_by = $1 ORDER BY created_at DESC",
      [user.id],
    ),
    sql<{ total: string }>(
      "SELECT COALESCE(SUM(amount),0)::text AS total FROM transactions WHERE user_id = $1 AND description ILIKE 'Referral commission%'",
      [user.id],
    ),
  ]);
  const referred = referredRes.rows;
  const earnings = Number(earnRes.rows[0]?.total ?? 0);

  return (
    <div className="space-y-6">
      {!controls.referrals_enabled && <PausedNotice feature="Referral invitations" />}
      <div>
        <p className="eyebrow">Affiliate</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Referrals</h1>
        <p className="mt-1 text-sm text-slate-400">Earn 5% commission on the first deposit of every trader you invite.</p>
      </div>

      <div className="neon-card overflow-hidden">
        <div className="relative">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-neon-violet/25 blur-[80px]" />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-center">
                <p className="font-mono text-2xl font-bold text-white">{referred.length}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest text-slate-500">Invited</p>
              </div>
              <div className="rounded-2xl border border-neon-lime/25 bg-neon-lime/5 px-5 py-4 text-center">
                <p className="font-mono text-2xl font-bold text-neon-lime">{money(earnings)}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest text-slate-500">Earned</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[
          { icon: Share2, title: "1. Share your link", body: "Send your unique link to friends, communities or social channels." },
          { icon: Users, title: "2. They sign up", body: "Your referral code is applied automatically when they create an account." },
          { icon: Gift, title: "3. You earn 5%", body: "Get 5% of their first confirmed deposit credited to your balance instantly." },
        ].map((s) => (
          <div key={s.title} className="neon-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-black/50 text-neon-violet">
              <s.icon className="h-4 w-4" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-white">{s.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="neon-card">
        <h2 className="text-sm font-semibold text-white">Referred traders</h2>
        {referred.length === 0 ? (
          <p className="mt-5 text-sm text-slate-500">No referrals yet. Share your link to start earning.</p>
        ) : (
          <div className="mt-4 divide-y divide-white/5">
            {referred.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neon-violet/20 text-xs font-bold text-white">
                    {r.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm text-white">{r.name}</p>
                    <p className="font-mono text-[11px] text-slate-500">@{r.username}</p>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-500">Joined {shortDate(r.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
