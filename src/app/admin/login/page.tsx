import { redirect } from "next/navigation";
import { AdminAuthShell } from "@/components/auth/AdminAuthShell";
import { AdminLoginForm } from "@/components/auth/AdminAuthForms";
import { getSessionUser, hasAdminAccount } from "@/lib/auth";

export const metadata = { title: "Admin Sign In", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; setup?: string; reset?: string }>;
}) {
  const user = await getSessionUser().catch(() => null);
  if (user?.role === "admin") redirect("/admin");

  const hasAdmin = await hasAdminAccount();
  if (!hasAdmin) redirect("/admin/setup");

  const { next, setup, reset } = await searchParams;
  const notice =
    setup === "1"
      ? "Administrator account created successfully. Sign in to open the admin console."
      : reset === "1"
        ? "Your admin password has been updated. Sign in with your new password."
        : undefined;

  return (
    <AdminAuthShell
      title="Admin sign in"
      description="Sign in with your administrator credentials to manage users, payouts and platform controls."
    >
      <AdminLoginForm next={next} notice={notice} />
    </AdminAuthShell>
  );
}
