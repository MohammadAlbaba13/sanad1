import { db } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/api";
import { findAlternatives } from "@/lib/alternatives";
import { toProductDTO } from "@/lib/dto";
import { getCurrentUser } from "@/lib/session";
import { clientKey, rateLimit } from "@/lib/rateLimit";
import { AlternativesBody } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`alt:${clientKey(req)}`, 20, 60_000)) return fail("RATE_LIMIT", "Too many requests", 429);
    const started = Date.now();
    const input = AlternativesBody.parse(await req.json());
    const r = await findAlternatives({ ...input, acceptSubstitutes: input.acceptSubstitutes ?? true });
    const user = await getCurrentUser();
    await db.aiInteraction
      .create({ data: { userId: user?.id ?? null, tool: "ALTERNATIVES", mode: "DEMO", intent: JSON.stringify({ l: input.localitySlug ?? null }), resultCount: r.exact.length + r.substitutes.length, latencyMs: Date.now() - started } })
      .catch(() => {});
    return ok({ ...r, products: Object.fromEntries(Object.entries(r.products).map(([id, p]) => [id, toProductDTO(p)])) });
  } catch (e) {
    return handleError(e);
  }
}
