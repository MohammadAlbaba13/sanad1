import { z } from "zod";
import { db } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";
import { getCurrentUser, getOrCreateGuest } from "@/lib/session";
import { clientKey, rateLimit } from "@/lib/rateLimit";

const Body = z
  .object({ supplierId: z.string().min(1).max(40).optional(), productId: z.string().min(1).max(40).optional() })
  .refine((b) => !!b.supplierId !== !!b.productId, "Provide exactly one of supplierId or productId");

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return ok({ suppliers: [], products: [] });
  const favs = await db.favorite.findMany({ where: { userId: user.id } });
  return ok({ suppliers: favs.filter((f) => f.supplierId).map((f) => f.supplierId), products: favs.filter((f) => f.productId).map((f) => f.productId) });
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`fav:${clientKey(req)}`, 60, 60_000)) return fail("RATE_LIMIT", "Too many requests", 429);
    const body = Body.parse(await req.json());
    const exists = body.supplierId
      ? await db.supplier.count({ where: { id: body.supplierId } })
      : await db.product.count({ where: { id: body.productId } });
    if (!exists) return fail("NOT_FOUND", "Item not found", 404);
    const user = await getOrCreateGuest();
    const where = body.supplierId ? { userId: user.id, supplierId: body.supplierId } : { userId: user.id, productId: body.productId };
    const existing = await db.favorite.findFirst({ where });
    if (!existing) await db.favorite.create({ data: where });
    return ok({ favorited: true }, existing ? 200 : 201);
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const body = Body.parse(await req.json());
    const user = await getCurrentUser();
    if (!user) return ok({ favorited: false });
    // userId in the filter guarantees users can only remove their own favorites
    await db.favorite.deleteMany({ where: body.supplierId ? { userId: user.id, supplierId: body.supplierId } : { userId: user.id, productId: body.productId } });
    return ok({ favorited: false });
  } catch (e) {
    return handleError(e);
  }
}
