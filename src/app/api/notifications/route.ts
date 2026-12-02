import { db } from "@/lib/db";
import { ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return ok([]);
  return ok(await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 }));
}

/** Mark all of the current user's notifications as read. */
export async function PATCH() {
  const user = await getCurrentUser();
  if (!user) return ok({ updated: 0 });
  const r = await db.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  return ok({ updated: r.count });
}
