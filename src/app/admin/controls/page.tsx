import { ShieldCheck } from "lucide-react";
import { getControls } from "@/lib/controls";
import { UserEndControlsForm } from "@/components/admin/UserEndControlsForm";

export const metadata = { title: "Admin · User-End Controls" };
export const dynamic = "force-dynamic";

export default async function AdminControlsPage() {
  const controls = await getControls();

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Platform configuration</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">User-end controls</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Toggle features, pause operations and publish a banner across the user dashboard. Changes are stored in the
          database and take effect immediately without a redeploy.
        </p>
      </div>

      <section className="neon-card max-w-4xl">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-brand-bright" /> Feature switches &amp; banner
        </h2>
        <UserEndControlsForm controls={controls} />
      </section>
    </div>
  );
}
