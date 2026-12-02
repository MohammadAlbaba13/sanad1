/**
 * Core logic tests. Run after `npm run db:setup` (uses the seeded demo DB).
 *   npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/lib/db";
import { normalize, tokens } from "../src/lib/normalize";
import { parseIntent } from "../src/lib/intent";
import { recommend } from "../src/lib/recommend";
import { findAlternatives } from "../src/lib/alternatives";
import { runAssistant } from "../src/lib/assistant";
import { AssistantBody, RfqBody } from "../src/lib/validation";

const localities = () => db.locality.findMany();

test("normalize unifies Arabic letter variants and strips diacritics", () => {
  assert.equal(normalize("سَنَد"), "سند");
  assert.equal(normalize("أإآ ة ى"), "ااا ه ي");
  assert.ok(tokens("العبوات الغذائية").includes("عبو"));
});

test("intent: food packaging in Hebron", async () => {
  const i = parseIntent("أبحث عن مورد لعبوات تغليف غذائية في الخليل بميزانية مناسبة.", await localities());
  assert.equal(i.categorySlug, "packaging");
  assert.equal(i.localitySlug, "hebron");
  assert.equal(i.foodRelated, true);
  assert.equal(i.budgetVague, true);
});

test("intent: multi-word locality, alternatives, quantity and budget", async () => {
  const locs = await localities();
  assert.equal(parseIntent("مورد ملابس قريب من رام الله", locs).localitySlug, "ramallah");
  assert.equal(parseIntent("المورد المعتاد لا يستطيع توفير علب الطعام", locs).wantsAlternatives, true);
  const i = parseIntent("I need 1000 food containers in Hebron, budget 600 shekel", locs);
  assert.equal(i.quantity, 1000);
  assert.equal(i.budget, 600);
});

test("recommendations only reference real database products", async () => {
  const i = parseIntent("علب طعام في الخليل", await localities());
  const r = await recommend(i);
  assert.ok(r.matches.length > 0);
  const ids = [...r.matches, ...r.alternatives].map((m) => m.productId);
  const found = await db.product.count({ where: { id: { in: ids } } });
  assert.equal(found, ids.length, "every recommended product must exist in the DB");
  // Top match is near Hebron
  const top = r.products[r.matches[0].productId];
  assert.ok(["hebron", "halhul", "dura", "bethlehem"].includes(top.supplier.locality.slug));
});

test("alternatives in a different material are flagged as needing confirmation", async () => {
  const r = await findAlternatives({ product: "علب طعام بلاستيك 500 مل", localitySlug: "hebron", acceptSubstitutes: true });
  assert.ok(r.reference);
  assert.ok(r.substitutes.length > 0);
  for (const s of r.substitutes) assert.equal(s.needsConfirmation, true);
  const refMat = r.products[r.reference!].material;
  for (const e of r.exact) assert.equal(r.products[e.productId].material, refMat);
});

test("AI fallback: provider failure falls back to the demo parser", async () => {
  const saved = { p: process.env.AI_PROVIDER, k: process.env.AI_API_KEY, f: globalThis.fetch };
  process.env.AI_PROVIDER = "anthropic";
  process.env.AI_API_KEY = "test-invalid";
  globalThis.fetch = (async () => { throw new Error("network down"); }) as typeof fetch;
  try {
    const r = await runAssistant("أبحث عن مورد لعبوات تغليف غذائية في الخليل");
    assert.equal(r.mode, "FALLBACK");
    assert.ok(r.matches.length > 0);
  } finally {
    process.env.AI_PROVIDER = saved.p;
    process.env.AI_API_KEY = saved.k;
    globalThis.fetch = saved.f;
  }
});

test("demo mode is used when no AI key is configured", async () => {
  delete process.env.AI_PROVIDER;
  const r = await runAssistant("قماش قطن");
  assert.equal(r.mode, "DEMO");
});

test("input validation rejects bad payloads", () => {
  assert.equal(AssistantBody.safeParse({ message: "x".repeat(501) }).success, false);
  assert.equal(AssistantBody.safeParse({ message: "" }).success, false);
  assert.equal(RfqBody.safeParse({ supplierId: "a", quantity: 0, deliveryLocality: "الخليل" }).success, false);
  assert.equal(RfqBody.safeParse({ supplierId: "a", quantity: 10, deliveryLocality: "" }).success, false);
  assert.equal(RfqBody.safeParse({ supplierId: "a", quantity: 10, deliveryLocality: "الخليل" }).success, true);
});
