import { ArrowDownToLine, ArrowUpRight, BadgeCheck, Bot, CalendarDays, KeyRound, UserRound } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { money, shortDate, statusColor } from "@/lib/format";
import { ProfileForm, PasswordForm, KycForm } from "@/components/app/ProfileForms";
import { StatTile } from "@/components/ui/DashboardUI";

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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Member since" value={shortDate(user.created_at)} icon={CalendarDays} accent="text-neon-cyan" ring="border-neon-cyan/25 bg-neon-cyan/10" sub="Account age" />
        <StatTile label="Deposited" value={money(Number(stats.deposits))} icon={ArrowDownToLine} accent="text-neon-lime" ring="border-neon-lime/25 bg-neon-lime/10" sub="Approved deposits" />
        <StatTile label="Withdrawn" value={money(Number(stats.withdrawals))} icon={ArrowUpRight} accent="text-neon-amber" ring="border-neon-amber/25 bg-neon-amber/10" sub="Paid out" />
        <StatTile label="Bots activated" value={stats.bots} icon={Bot} accent="text-neon-violet" ring="border-neon-violet/25 bg-neon-violet/10" sub="All time" />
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
