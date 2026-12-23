import { getNotifications } from "@/lib/notify";
import { requireUser } from "@/lib/auth";
import { NotificationsCenter } from "@/components/app/NotificationsCenter";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await requireUser();
  const items = await getNotifications("user", user.id, 80);
  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Activity</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Notification center</h1>
        <p className="mt-1 text-sm text-slate-400">
          Every trade, wallet update, AI portfolio payout and account alert in one place.
        </p>
      </div>
      <NotificationsCenter initial={items} />
    </div>
  );
}
