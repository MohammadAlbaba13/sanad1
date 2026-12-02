import { RfqBody } from "@/lib/validation";
import { db } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";
import { getCurrentUser, getOrCreateGuest } from "@/lib/session";
import { clientKey, rateLimit } from "@/lib/rateLimit";


/** List the current user's own requests only. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return ok([]);
  const rows = await db.quotationRequest.findMany({
    where: { buyerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { supplier: { select: { nameAr: true, nameEn: true, slug: true } }, product: { select: { nameAr: true, nameEn: true } } },
  });
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`rfq:${clientKey(req)}`, 10, 60_000)) return fail("RATE_LIMIT", "Too many requests", 429);
    const body = RfqBody.parse(await req.json());
    const supplier = await db.supplier.findUnique({ where: { id: body.supplierId } });
    if (!supplier) return fail("NOT_FOUND", "Supplier not found", 404);
    if (body.productId) {
      const product = await db.product.findUnique({ where: { id: body.productId } });
      if (!product || product.supplierId !== supplier.id) return fail("VALIDATION", "Product does not belong to supplier", 422);
    }
    const user = await getOrCreateGuest();
    const rfq = await db.quotationRequest.create({
      data: {
        buyerId: user.id,
        supplierId: supplier.id,
        productId: body.productId,
        quantity: body.quantity,
        specifications: body.specifications || null,
        budget: body.budget ?? null,
        deliveryLocality: body.deliveryLocality,
        notes: body.notes || null,
        status: "AWAITING",
        isDemo: supplier.isDemo,
      },
    });
    await db.notification.create({
      data: {
        userId: user.id,
        type: "RFQ_SUBMITTED",
        titleAr: "تم إرسال طلب عرض السعر",
        titleEn: "Quotation request sent",
        bodyAr: `أُرسل طلبك إلى ${supplier.nameAr} وهو الآن بانتظار الرد.${supplier.isDemo ? " (مورد تجريبي — لن يصل رد حقيقي)" : ""}`,
        bodyEn: `Your request was sent to ${supplier.nameEn} and is awaiting a reply.${supplier.isDemo ? " (Demo supplier — no real reply will arrive)" : ""}`,
        link: "/my",
      },
    });
    return ok({ id: rfq.id, status: rfq.status }, 201);
  } catch (e) {
    return handleError(e);
  }
}
