// Live counts for the rotating reminders beside the admin search bar (admin only):
//   GET /api/admin/reminders → { codToConfirm, payuUnpaid, toPack, toShip, codCash, outOfStock, lowStock }
// The top bar calls this every 30 seconds and whenever the admin comes back to the tab.
import { getAdminSession } from "@/lib/auth";
import { getAdminReminderCounts } from "@/server/queries/admin/dashboard";

export async function GET() {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return Response.json(await getAdminReminderCounts(), { headers: { "Cache-Control": "no-store" } });
}
