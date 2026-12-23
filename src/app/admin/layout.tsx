import Link from "next/link";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/Logo";
import { AdminTabs } from "@/components/admin/AdminTabs";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-ink-950">
      <div className="grid-bg pointer-events-none fixed inset-0 opacity-25" />
      <header className="relative border-b border-white/5 bg-ink-950/80 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo href="/admin" />
            <span className="hidden items-center gap-1.5 rounded-full border border-neon-amber/30 bg-neon-amber/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-neon-amber sm:inline-flex">
              <ShieldCheck className="h-3 w-3" /> Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/app" className="btn-ghost px-3 py-2 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" /> User dashboard
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="btn-ghost px-3 py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="relative border-b border-white/5 bg-ink-950/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-2.5 sm:px-6 lg:px-8">
          <AdminTabs />
        </div>
      </div>
      <main className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
