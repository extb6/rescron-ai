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
      <NotificationsCenter initial={items} />
    </div>
  );
}
