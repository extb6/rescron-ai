import { redirect } from "next/navigation";
import { AdminAuthShell } from "@/components/auth/AdminAuthShell";
import { AdminSetupForm } from "@/components/auth/AdminAuthForms";
import { hasAdminAccount } from "@/lib/auth";

export const metadata = { title: "Admin Setup", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  const hasAdmin = await hasAdminAccount();
  if (hasAdmin) redirect("/admin/login");

  return (
    <AdminAuthShell
      title="Create administrator account"
      description="No administrator exists yet. This one-time setup creates the first admin account. Once completed, this page locks permanently and future sign-ins happen from the admin login page."
    >
      <AdminSetupForm />
    </AdminAuthShell>
  );
}
