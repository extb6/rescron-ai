import { BadgeCheck, KeyRound, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, shortDate, statusColor } from "@/lib/format";
import { ProfileForm, PasswordForm, KycForm } from "@/components/app/ProfileForms";

export const metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const statsRes = await sql<{ deposits: string; withdrawals: string; bots: string }>(
    `SELECT
       (SELECT COALESCE(SUM(amount),0)::text FROM deposits WHERE user_id = $1 AND status = 'completed') AS deposits,
       (SELECT COALESCE(SUM(amount),0)::text FROM withdrawals WHERE user_id = $1 AND status = 'completed') AS withdrawals,
       (SELECT COUNT(*)::text FROM bot_activations WHERE user_id = $1) AS bots`,
    [user.id],
  );
  const stats = statsRes.rows[0];

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Account</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Profile &amp; Security</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your personal details, password and verification.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="neon-card">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Member since</p>
          <p className="mt-2 font-mono text-sm font-bold text-white">{shortDate(user.created_at)}</p>
        </div>
        <div className="neon-card">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Deposited</p>
          <p className="mt-2 font-mono text-sm font-bold text-white">{money(Number(stats.deposits))}</p>
        </div>
        <div className="neon-card">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Withdrawn</p>
          <p className="mt-2 font-mono text-sm font-bold text-white">{money(Number(stats.withdrawals))}</p>
        </div>
        <div className="neon-card">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Bots activated</p>
          <p className="mt-2 font-mono text-sm font-bold text-white">{stats.bots}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <UserRound className="h-4 w-4 text-neon-violet" /> Personal information
          </h2>
          <div className="mt-4">
            <ProfileForm name={user.name} username={user.username} email={user.email} />
          </div>
        </div>

        <div className="neon-card">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="h-4 w-4 text-neon-cyan" /> Change password
          </h2>
          <div className="mt-4">
            <PasswordForm />
          </div>
        </div>

        <div className="neon-card lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <BadgeCheck className="h-4 w-4 text-neon-lime" /> Identity verification (KYC)
            </h2>
            <span className={`badge ${statusColor(user.kyc_status === "none" ? "pending" : user.kyc_status)}`}>
              {user.kyc_status === "none" ? "not submitted" : user.kyc_status}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400">
            KYC is optional for trading but may be requested before large withdrawals. Submit your details and our team
            will review them.
          </p>
          <div className="mt-4 max-w-xl">
            <KycForm />
          </div>
        </div>
      </div>
    </div>
  );
}
