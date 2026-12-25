import Link from "next/link";
import { Search, Users } from "lucide-react";
import { sql } from "@/lib/db";
import { money, shortDate } from "@/lib/format";
import { AdminUserActions } from "@/components/admin/AdminUserActions";
import { CreateUserButton, UserProfileButton } from "@/components/admin/UserProfileModal";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin · Users" };
export const dynamic = "force-dynamic";

type Row = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  admin_role: string;
  balance: number;
  kyc_status: string;
  status: string;
  created_at: string;
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const admin = await requireAdmin();
  const { q } = await searchParams;
  const term = (q || "").trim().toLowerCase();
  const users = term
    ? (
        await sql<Row>(
          `SELECT id, name, username, email, role, admin_role, balance::float8 AS balance, kyc_status, status, created_at
           FROM users WHERE lower(name) LIKE $1 OR lower(email) LIKE $1 OR lower(username) LIKE $1
           ORDER BY created_at DESC LIMIT 100`,
          [`%${term}%`],
        )
      ).rows
    : (
        await sql<Row>(
          `SELECT id, name, username, email, role, admin_role, balance::float8 AS balance, kyc_status, status, created_at
           FROM users ORDER BY created_at DESC LIMIT 100`,
        )
      ).rows;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
          <p className="eyebrow">User management</p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Accounts</h1>
          <p className="mt-1 text-sm text-slate-400">
            Adjust balances, verify KYC, suspend accounts or send direct notifications. Every action notifies the user.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CreateUserButton />
          <Link href="/admin/notifications" className="btn-ghost shrink-0 px-4 py-2.5 text-xs">
            Send broadcast
          </Link>
        </div>
      </div>

      <form className="relative max-w-md" method="get">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input name="q" defaultValue={q || ""} placeholder="Search by name, username or email" className="input pl-10" />
      </form>

      <section className="neon-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Users className="h-4 w-4 text-brand-bright" /> {users.length} accounts</h2>
        </div>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 text-right font-medium">Balance</th>
                <th className="px-4 py-3 font-medium">KYC</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 text-right font-medium">Controls</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/[0.04] align-top last:border-0">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{u.name}</p>
                    <p className="font-mono text-[10px] text-slate-500">@{u.username} · {u.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`badge ${u.role === "admin" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-300"}`}>
                      {u.role === "admin" && u.admin_role ? `admin · ${u.admin_role}` : u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-neon-lime num">{money(u.balance)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`badge ${u.kyc_status === "verified" ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : u.kyc_status === "pending" ? "border-neon-amber/30 bg-neon-amber/10 text-neon-amber" : "border-white/10 bg-white/5 text-slate-400"}`}>
                      {u.kyc_status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`badge ${u.status === "suspended" ? "border-neon-red/30 bg-neon-red/10 text-neon-red" : "border-neon-lime/30 bg-neon-lime/10 text-neon-lime"}`}>
                      {u.status || "active"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">{shortDate(u.created_at)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col items-end gap-2">
                      <UserProfileButton userId={u.id} name={u.name} />
                      <AdminUserActions user={u} isSelf={u.id === admin.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
