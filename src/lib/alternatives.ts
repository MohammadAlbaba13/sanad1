/**
 * Smart Alternative Finder. Works entirely from stored product attributes.
 * Equivalence is never claimed: different-material items are always flagged
 * as substitutes that need confirmation.
 */
import { GENERIC_QUESTIONS, SPEC_LABELS, SUBSTITUTE_QUESTIONS } from "./specs";
import { db } from "./db";
import { distanceKm, parseSpecs } from "./format";
import { tokens, tokenMatch } from "./normalize";
import { MATERIAL_LABELS, loadProducts, type Bi, type LoadedProduct } from "./recommend";

export type AltInput = {
  product: string;
  specs?: string;
  quantity?: number | null;
  maxPrice?: number | null;
  localitySlug?: string | null;
  acceptSubstitutes: boolean;
};

export type SpecDiff = { key: string; label: Bi; ref: Bi | null; value: Bi | null; same: boolean };

export type AltItem = {
  productId: string;
  kind: "exact" | "substitute";
  needsConfirmation: boolean;
  distanceKm: number | null;
  priceDiffPct: number | null;
  withinBudget: boolean | null;
  belowMoq: boolean;
  diffs: SpecDiff[];
  explanation: Bi;
};

export async function findAlternatives(input: AltInput) {
  const q = tokens(`${input.product} ${input.specs ?? ""}`);
  const nameQ = tokens(input.product);
  const all = await loadProducts();
  const locality = input.localitySlug ? await db.locality.findUnique({ where: { slug: input.localitySlug } }) : null;

  // Reference: best name match that belongs to a substitute group
  const ranked = all
    .map((p) => ({ p, s: tokenMatch(nameQ, p.searchText) + 0.3 * tokenMatch(q, p.searchText) + (p.substituteGroup ? 0.05 : 0) }))
    .filter((x) => x.s >= 0.34)
    .sort((a, b) => b.s - a.s);
  const ref = ranked[0]?.p ?? null;
  if (!ref) return { reference: null, exact: [], substitutes: [], questions: GENERIC_QUESTIONS, products: {} };

  const refSpecs = parseSpecs(ref.specs);
  const group = ref.substituteGroup;
  const products: Record<string, LoadedProduct> = { [ref.id]: ref };

  const build = (p: LoadedProduct, kind: "exact" | "substitute"): AltItem => {
    products[p.id] = p;
    const specs = parseSpecs(p.specs);
    const keys = Array.from(new Set([...Object.keys(refSpecs), ...Object.keys(specs)])).filter((k) => k !== "pack");
    const diffs: SpecDiff[] = keys.map((k) => ({
      key: k,
      label: SPEC_LABELS[k] ?? { ar: k, en: k },
      ref: refSpecs[k] ?? null,
      value: specs[k] ?? null,
      same: !!refSpecs[k] && !!specs[k] && refSpecs[k].en === specs[k].en,
    }));
    const priceDiffPct = p.price != null && ref.price != null && ref.price > 0 ? Math.round(((p.price - ref.price) / ref.price) * 100) : null;
    const mat = p.material ? MATERIAL_LABELS[p.material] : null;
    const differing = diffs.filter((d) => !d.same).map((d) => d.label);
    const explanation: Bi =
      kind === "exact"
        ? {
            ar: `نفس نوع المنتج ونفس المادة${mat ? ` (${mat.ar})` : ""} ${p.supplierId === ref.supplierId ? "من نفس المورد" : "لدى مورد آخر"}.${differing.length ? ` يختلف في: ${differing.map((d) => d.ar).join("، ")}.` : ""}`,
            en: `Same product type and material${mat ? ` (${mat.en})` : ""} ${p.supplierId === ref.supplierId ? "from the same supplier" : "from another supplier"}.${differing.length ? ` Differs in: ${differing.map((d) => d.en).join(", ")}.` : ""}`,
          }
        : {
            ar: `بديل محتمل من نفس مجموعة الاستخدام${mat ? ` بمادة ${mat.ar}` : ""}. يختلف في: ${differing.map((d) => d.ar).join("، ") || "المادة"}. لا نعتبره مكافئًا قبل تأكيد المواصفات مع المورد.`,
            en: `Possible substitute from the same use group${mat ? ` in ${mat.en}` : ""}. Differs in: ${differing.map((d) => d.en).join(", ") || "material"}. Not considered equivalent until specs are confirmed with the supplier.`,
          };
    return {
      productId: p.id,
      kind,
      needsConfirmation: kind === "substitute" || differing.length > 0,
      distanceKm: locality ? Math.round(distanceKm(locality, p.supplier.locality)) : null,
      priceDiffPct,
      withinBudget: input.maxPrice != null && p.price != null ? p.price <= input.maxPrice : null,
      belowMoq: input.quantity != null && p.minOrderQty != null && input.quantity < p.minOrderQty,
      diffs,
      explanation,
    };
  };

  const sortFn = (a: AltItem, b: AltItem) => {
    const pa = products[a.productId], pb = products[b.productId];
    const av = (x: LoadedProduct) => (x.availability === "IN_STOCK" ? 0 : x.availability === "LIMITED" ? 1 : x.availability === "UNKNOWN" ? 2 : 3);
    return av(pa) - av(pb) || (a.distanceKm ?? 0) - (b.distanceKm ?? 0) || (pa.price ?? 1e9) - (pb.price ?? 1e9);
  };

  const exact: AltItem[] = [];
  const substitutes: AltItem[] = [];
  for (const p of all) {
    if (p.id === ref.id) continue;
    if (group && p.substituteGroup === group) {
      if (p.material === ref.material) exact.push(build(p, "exact"));
      else if (input.acceptSubstitutes && p.availability !== "OUT_OF_STOCK") substitutes.push(build(p, "substitute"));
    } else if (!group && p.categoryId === ref.categoryId && tokenMatch(nameQ, p.searchText) >= 0.5) {
      exact.push(build(p, "exact"));
    }
  }
  exact.sort(sortFn);
  substitutes.sort(sortFn);

  const questions = [...(group ? SUBSTITUTE_QUESTIONS[group] ?? [] : []), ...GENERIC_QUESTIONS];
  return { reference: ref.id, exact, substitutes, questions, products };
}
