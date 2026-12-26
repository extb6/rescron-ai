import { redirect } from "next/navigation";
import { AdminAuthShell } from "@/components/auth/AdminAuthShell";
import { AdminForgotForm } from "@/components/auth/AdminAuthForms";
import { hasAdminAccount } from "@/lib/auth";

export const metadata = { title: "Admin Password Reset", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminForgotPasswordPage() {
  const hasAdmin = await hasAdminAccount();
  if (!hasAdmin) redirect("/admin/setup");

  return (
    <AdminAuthShell
      title="Reset admin password"
      description="Enter your administrator email and we'll send a secure, single-use link to choose a new password. The link expires in 60 minutes."
    >
      <AdminForgotForm />
    </AdminAuthShell>
  );
}
