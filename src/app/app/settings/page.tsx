import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getUserPrefs } from "@/lib/prefs";
import { SettingsPanel, type KycSubmissionRow } from "@/components/app/SettingsPanel";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireUser();
  const [{ tab }, prefs, subsRes, settings] = await Promise.all([
    searchParams,
    getUserPrefs(user.id),
    sql<KycSubmissionRow>(
      `SELECT id, full_name, country, document_type, document_number, status, reason, created_at, reviewed_at
       FROM kyc_submissions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
      [user.id],
    ),
    getSettings(),
  ]);
  return (
    <SettingsPanel
      tab={tab ?? "profile"}
      prefs={prefs}
      submissions={subsRes.rows}
      kycInstructions={settings.kyc_instructions || ""}
      user={{
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        country: user.country,
        whatsapp: user.whatsapp,
        telegram: user.telegram,
        zangi: user.zangi,
        email_verified: user.email_verified,
        kyc_status: user.kyc_status,
        created_at: user.created_at,
        ambassador_status: user.ambassador_status,
        avatar_url: user.avatar_url || "",
      }}
    />
  );
}
