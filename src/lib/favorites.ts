import "server-only";
import { db } from "./db";
import { getCurrentUser } from "./session";

export async function getFavoriteSets() {
  const user = await getCurrentUser();
  if (!user) return { suppliers: new Set<string>(), products: new Set<string>() };
  const favs = await db.favorite.findMany({ where: { userId: user.id }, select: { supplierId: true, productId: true } });
  return {
    suppliers: new Set(favs.map((f) => f.supplierId).filter(Boolean) as string[]),
    products: new Set(favs.map((f) => f.productId).filter(Boolean) as string[]),
  };
}
