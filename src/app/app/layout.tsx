import { requireUser } from "@/lib/auth";
import { accrueUser } from "@/lib/profit";
import { AppNav } from "@/components/app/AppNav";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  await accrueUser(user.id).catch(() => {});
  const fresh = await sql<{ balance: string }>("SELECT balance FROM users WHERE id = $1", [user.id]);
  const balance = Number(fresh.rows[0]?.balance ?? user.balance);

  return (
    <div className="min-h-screen bg-ink-950">
      <div className="grid-bg pointer-events-none fixed inset-0 opacity-30" />
      <AppNav name={user.name} username={user.username} balance={balance} role={user.role} />
      <div className="relative lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
