import Link from "next/link";
import { ArrowLeft, Link2Off } from "lucide-react";
import { AdminAuthShell } from "@/components/auth/AdminAuthShell";
import { AdminResetForm } from "@/components/auth/AdminAuthForms";
import { getValidAdminReset } from "@/lib/password-reset";

export const metadata = { title: "Set New Admin Password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const cleanToken = (token ?? "").trim();
  const valid = await getValidAdminReset(cleanToken);

  if (!valid) {
    return (
      <AdminAuthShell
        title="Reset link expired"
        description="This password reset link is invalid, has already been used, or has expired. Request a fresh link to continue."
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-neon-red/25 bg-neon-red/10 text-neon-red">
            <Link2Off className="h-5 w-5" />
          </span>
          <Link
            href="/admin/forgot-password"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 px-5 text-sm font-bold text-ink-950 transition hover:brightness-110"
          >
            <ArrowLeft className="h-4 w-4" /> Request a new link
          </Link>
        </div>
      </AdminAuthShell>
    );
  }

  return (
    <AdminAuthShell
      title="Set a new admin password"
      description={`Choose a new password for ${valid.email}. For security, this reset link can only be used once.`}
    >
      <AdminResetForm token={cleanToken} />
    </AdminAuthShell>
  );
}
