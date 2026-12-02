import { db } from "./db";
import { aiConfigured, extractIntentLive } from "./ai";
import { followUpFor, parseIntent, type Intent } from "./intent";
import { recommend } from "./recommend";
import { toProductDTO, type ProductDTO } from "./dto";

export type AssistantResult = {
  mode: "DEMO" | "LIVE" | "FALLBACK";
  intent: Intent;
  labels: { category: { ar: string; en: string } | null; locality: { ar: string; en: string } | null };
  followUp: { ar: string; en: string } | null;
  matches: Awaited<ReturnType<typeof recommend>>["matches"];
  alternatives: Awaited<ReturnType<typeof recommend>>["alternatives"];
  products: Record<string, ProductDTO>;
};

/** Core assistant pipeline: understand → query DB → rank → explain. */
export async function runAssistant(message: string, userId?: string | null): Promise<AssistantResult> {
  const started = Date.now();
  const [localities, categories] = await Promise.all([db.locality.findMany(), db.category.findMany()]);

  let mode: AssistantResult["mode"] = "DEMO";
  let intent: Intent;
  if (aiConfigured()) {
    try {
      intent = await extractIntentLive(message, localities, categories.map((c) => c.slug));
      mode = "LIVE";
    } catch (e) {
      console.warn("[assistant] AI provider failed, using demo parser:", e instanceof Error ? e.message : "unknown");
      intent = parseIntent(message, localities);
      mode = "FALLBACK";
    }
  } else {
    intent = parseIntent(message, localities);
  }

  const rec = await recommend(intent);
  const cat = categories.find((c) => c.slug === intent.categorySlug);
  const loc = localities.find((l) => l.slug === intent.localitySlug);

  // Data minimization: store only the structured intent, never the raw message.
  await db.aiInteraction
    .create({
      data: {
        userId: userId ?? null,
        tool: "ASSISTANT",
        mode,
        intent: JSON.stringify({ c: intent.categorySlug, l: intent.localitySlug, q: intent.quantity, b: intent.budget, alt: intent.wantsAlternatives }),
        resultCount: rec.matches.length + rec.alternatives.length,
        latencyMs: Date.now() - started,
      },
    })
    .catch(() => {});

  return {
    mode,
    intent,
    labels: { category: cat ? { ar: cat.nameAr, en: cat.nameEn } : null, locality: loc ? { ar: loc.nameAr, en: loc.nameEn } : null },
    followUp: followUpFor(intent),
    matches: rec.matches,
    alternatives: rec.alternatives,
    products: Object.fromEntries(Object.entries(rec.products).map(([id, p]) => [id, toProductDTO(p)])),
  };
}
