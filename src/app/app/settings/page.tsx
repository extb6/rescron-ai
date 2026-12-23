import { requireUser } from "@/lib/auth";
import { getUserPrefs } from "@/lib/prefs";
import { SettingsPanel } from "@/components/app/SettingsPanel";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireUser();
  const [{ tab }, prefs] = await Promise.all([searchParams, getUserPrefs(user.id)]);
  return (
    <SettingsPanel
      tab={tab ?? "profile"}
      prefs={prefs}
      user={{
        name: user.name,
        username: user.username,
        email: user.email,
        kyc_status: user.kyc_status,
        created_at: user.created_at,
      }}
    />
  );
}
