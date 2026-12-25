import { requireUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getControls } from "@/lib/controls";
import { HelpCenter } from "@/components/app/HelpCenter";

export const metadata = { title: "Help & Support" };
export const dynamic = "force-dynamic";

type Ticket = {
  id: number;
  subject: string;
  category: string;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
};

export default async function HelpPage() {
  const user = await requireUser();
  const [tickets, controls] = await Promise.all([
    sql<Ticket>(
      `SELECT id, subject, category, message, status, admin_reply, created_at
       FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30`,
      [user.id],
    ),
    getControls(),
  ]);
  return (
    <div className="space-y-6">
      <HelpCenter tickets={tickets.rows} supportEmail={controls.support_email} />
    </div>
  );
}
