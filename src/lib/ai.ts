/**
 * Optional live AI provider for REQUEST UNDERSTANDING ONLY.
 * The model extracts structured fields from the user's text. It never
 * produces supplier names, prices, phone numbers or stock levels — those
 * always come from the database (see recommend.ts).
 *
 * Configure in .env:  AI_PROVIDER=anthropic|openai|none, AI_API_KEY, AI_MODEL
 * Keys stay on the server; nothing here is imported by client components.
 */
import { z } from "zod";
import type { Intent, LocalityRef } from "./intent";
import { tokens } from "./normalize";

const Extracted = z.object({
  product: z.string().max(120).nullable(),
  categorySlug: z.string().max(40).nullable(),
  localitySlug: z.string().max(40).nullable(),
  nearby: z.boolean().default(false),
  quantity: z.number().positive().max(10_000_000).nullable(),
  budget: z.number().positive().max(100_000_000).nullable(),
  wantsAlternatives: z.boolean().default(false),
  foodRelated: z.boolean().default(false),
  keywordsAr: z.array(z.string().max(40)).max(10).default([]),
});

export function aiConfigured() {
  const p = process.env.AI_PROVIDER;
  return (p === "anthropic" || p === "openai") && !!process.env.AI_API_KEY;
}

export async function extractIntentLive(text: string, localities: LocalityRef[], categories: string[]): Promise<Intent> {
  const provider = process.env.AI_PROVIDER;
  const key = process.env.AI_API_KEY!;
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS ?? 12000);

  const system = [
    "You extract structured purchasing intent for a Palestinian B2B supplier directory.",
    "Return ONLY a JSON object, no prose, with keys:",
    "product (string|null), categorySlug (one of: " + categories.join(", ") + " | null),",
    "localitySlug (one of: " + localities.map((l) => `${l.slug}=${l.nameAr}`).join(", ") + " | null),",
    "nearby (bool), quantity (number|null), budget (number in ILS|null), wantsAlternatives (bool), foodRelated (bool),",
    "keywordsAr (array of up to 8 short Arabic search keywords for the product, include synonyms).",
    "Never invent suppliers, prices or contact details.",
  ].join(" ");

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let content: string;
    if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "claude-haiku-5-5",
          max_tokens: 400,
          system,
          messages: [{ role: "user", content: text }],
        }),
      });
      if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
      const j = (await res.json()) as { content?: { type: string; text?: string }[] };
      content = j.content?.find((c) => c.type === "text")?.text ?? "";
    } else {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: system }, { role: "user", content: text }],
        }),
      });
      if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
      const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      content = j.choices?.[0]?.message?.content ?? "";
    }

    const json = content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);
    const e = Extracted.parse(JSON.parse(json));
    // Only accept slugs that actually exist
    const categorySlug = e.categorySlug && categories.includes(e.categorySlug) ? e.categorySlug : null;
    const localitySlug = e.localitySlug && localities.some((l) => l.slug === e.localitySlug) ? e.localitySlug : null;
    const kw = tokens([e.product ?? "", ...e.keywordsAr].join(" "));
    return {
      product: e.product,
      categorySlug,
      localitySlug,
      nearby: e.nearby,
      quantity: e.quantity,
      budget: e.budget,
      budgetVague: false,
      wantsAlternatives: e.wantsAlternatives,
      foodRelated: e.foodRelated,
      keywords: kw,
    };
  } finally {
    clearTimeout(timer);
  }
}
