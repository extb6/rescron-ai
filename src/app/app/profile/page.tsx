import Link from "next/link";
import { ArrowDownToLine, ArrowRight, ArrowUpRight, BadgeCheck, Bot, CalendarDays, Crown, KeyRound, UserRound } from "lucide-react";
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
            <ProfileForm name={user.name} username={user.username} email={user.email} phone={user.phone ?? ""} country={user.country ?? ""} whatsapp={user.whatsapp ?? ""} telegram={user.telegram ?? ""} zangi={user.zangi ?? ""} />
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
            <KycForm defaultCountry={user.country ?? ""} defaultPhone={user.phone ?? ""} />
          </div>
        </div>

        <div className="neon-card lg:col-span-2 border-amber-300/25 bg-gradient-to-r from-amber-400/[0.08] via-ink-900 to-ink-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
                <Crown className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Become an Ambassador</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {user.kyc_status === "verified"
                    ? "Your KYC is verified — apply to the Ambassador programme for boosted commission, privileges and tasks."
                    : "KYC-verified members can apply to become Ambassadors. Complete KYC verification to unlock the programme."}
                </p>
              </div>
            </div>
            <Link href="/app/ambassador" className="btn-primary shrink-0 px-4 py-2.5 text-xs">
              {user.ambassador_status === "ambassador" ? "Ambassador hub" : "View programme"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
