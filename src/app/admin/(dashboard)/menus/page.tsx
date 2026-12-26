import { PageHeader } from "@/components/ui/DashboardUI";
import { MenuManager } from "@/components/admin/MenuManager";
import { getAllMenus } from "@/lib/menus";

export const metadata = { title: "Admin · Menu Settings" };
export const dynamic = "force-dynamic";

export default async function AdminMenusPage() {
  const menus = await getAllMenus();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Navigation"
        title="Menu settings"
        description="Create, reorder, edit or hide the menu entries shown on the public website, the user dashboard and the admin console. Hidden items stay saved but are removed from the menu until you show them again."
      />
      <MenuManager initial={menus} />
    </div>
  );
}
