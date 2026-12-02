/**
 * Database-backed ranking for the AI assistant.
 * Every recommendation is a real Product row; reasons are generated only from
 * stored attributes. Nothing here invents suppliers, prices or stock levels.
 */
import { db } from "./db";
import { distanceKm, parseSpecs } from "./format";
import type { Intent } from "./intent";
import { tokens, tokenMatch } from "./normalize";

export type Bi = { ar: string; en: string };

export type RecItem = {
  productId: string;
  score: number;
  kind: "match" | "alternative";
  needsConfirmation: boolean;
  distanceKm: number | null;
  reasons: Bi[];
  warnings: Bi[];
};

export const MATERIAL_LABELS: Record<string, Bi> = {
  PP: { ar: "بلاستيك PP", en: "PP plastic" },
  ALU: { ar: "ألمنيوم", en: "aluminium" },
  KRAFT: { ar: "ورق كرافت", en: "kraft paper" },
  BAGASSE: { ar: "ألياف قصب السكر", en: "bagasse fiber" },
  CORRUGATED: { ar: "كرتون مضلّع", en: "corrugated board" },
  TIN: { ar: "عبوة معدنية", en: "metal tin" },
  PLASTIC: { ar: "بلاستيك غذائي", en: "food-grade plastic" },
  COTTON: { ar: "قطن", en: "cotton" },
  BLEND: { ar: "قطن مخلوط", en: "cotton blend" },
  VINYL: { ar: "فينيل", en: "vinyl" },
  WOOD: { ar: "خشب", en: "wood" },
  METAL: { ar: "معدن", en: "metal" },
};

const productInclude = { supplier: { include: { locality: true } }, category: true } as const;

export async function loadProducts(where: object = {}) {
  return db.product.findMany({ where, include: productInclude });
}
export type LoadedProduct = Awaited<ReturnType<typeof loadProducts>>[number];

export async function recommend(intent: Intent, opts: { limit?: number } = {}) {
  const limit = opts.limit ?? 6;
  const [products, locality] = await Promise.all([
    loadProducts(),
    intent.localitySlug ? db.locality.findUnique({ where: { slug: intent.localitySlug } }) : Promise.resolve(null),
  ]);

  const qTokens = intent.keywords.length ? tokens(intent.keywords.join(" ")) : [];
  const scored: (RecItem & { p: LoadedProduct; text: number })[] = [];

  for (const p of products) {
    const reasons: Bi[] = [];
    const warnings: Bi[] = [];
    const text = tokenMatch(qTokens, p.searchText);
    const catMatch = intent.categorySlug != null && p.category.slug === intent.categorySlug;
    if (text < 0.2 && !catMatch) continue;

    let score = text * 45;
    if (text >= 0.2) reasons.push({ ar: "اسم المنتج ووصفه يطابقان كلمات طلبك", en: "Product name and description match your request" });
    if (catMatch) {
      score += 20;
      reasons.push({ ar: `ضمن فئة «${p.category.nameAr}»`, en: `In the “${p.category.nameEn}” category` });
    }

    const specs = parseSpecs(p.specs);
    if (intent.foodRelated && specs.foodSafe?.en === "Yes") {
      score += 8;
      reasons.push({ ar: "مسجّل كآمن للتلامس مع الطعام", en: "Recorded as food-contact safe" });
    }

    let dist: number | null = null;
    if (locality) {
      dist = Math.round(distanceKm(locality, p.supplier.locality));
      if (p.supplier.localityId === locality.id) {
        score += 25;
        reasons.push({ ar: `المورد في ${locality.nameAr} نفسها`, en: `Supplier is in ${locality.nameEn}` });
      } else if (dist <= 15) {
        score += 18;
        reasons.push({ ar: `قريب: ${p.supplier.locality.nameAr} (~${dist} كم)`, en: `Nearby: ${p.supplier.locality.nameEn} (~${dist} km)` });
      } else if (dist <= 35) {
        score += 9;
        reasons.push({ ar: `${p.supplier.locality.nameAr} على بُعد ~${dist} كم`, en: `${p.supplier.locality.nameEn}, ~${dist} km away` });
      } else {
        score -= Math.min(15, dist / 8);
      }
    }

    switch (p.availability) {
      case "IN_STOCK":
        score += 10;
        reasons.push({ ar: "مسجّل كمتوفر", en: "Recorded as in stock" });
        break;
      case "LIMITED":
        score += 3;
        warnings.push({ ar: "الكمية محدودة حسب آخر تحديث", en: "Limited quantity per last update" });
        break;
      case "OUT_OF_STOCK":
        score -= 30;
        warnings.push({ ar: "غير متوفر حاليًا حسب آخر تحديث", en: "Currently unavailable per last update" });
        break;
      default:
        warnings.push({ ar: "حالة التوفّر غير معروفة — تحقّق مع المورد", en: "Availability unknown — check with the supplier" });
    }

    if (p.price != null && intent.budget != null) {
      const total = intent.quantity ? p.price * intent.quantity : p.price;
      if (total <= intent.budget) {
        score += 8;
        reasons.push({ ar: "السعر المسجّل ضمن ميزانيتك", en: "Recorded price is within your budget" });
      } else {
        score -= 6;
        warnings.push({ ar: "السعر المسجّل أعلى من ميزانيتك", en: "Recorded price is above your budget" });
      }
    }
    if (p.price != null) score += 2;
    if (intent.quantity != null && p.minOrderQty != null && intent.quantity < p.minOrderQty) {
      score -= 8;
      warnings.push({ ar: `الحد الأدنى للطلب ${p.minOrderQty} ${p.unitAr}`, en: `Minimum order is ${p.minOrderQty} ${p.unitEn}` });
    }

    scored.push({ productId: p.id, p, text, score: Math.round(score), kind: "match", needsConfirmation: false, distanceKm: dist, reasons, warnings });
  }

  scored.sort((a, b) => b.score - a.score);

  // Primary matches: best text matches first
  const strong = scored.filter((s) => s.text >= 0.34 || (s.text >= 0.2 && intent.categorySlug));
  let matches = (strong.length ? strong : scored).slice(0, limit);

  // Alternatives: same substitute group, different material, available
  const alternatives: typeof scored = [];
  // Reference = the grouped product that best matches the wording of the request
  const refItem = [...scored].filter((s) => s.p.substituteGroup).sort((a, b) => b.text - a.text || b.score - a.score)[0];
  const needAlt = intent.wantsAlternatives || matches.some((m) => m.p.availability === "OUT_OF_STOCK");
  if (needAlt && refItem && refItem.text >= 0.2) {
    const ref = refItem.p;
    const refMaterials = new Set([ref.material]);
    if (intent.wantsAlternatives) {
      // keep only same-material items as "matches"; other materials become alternatives below
      matches = matches.filter((m) => !(m.p.substituteGroup === ref.substituteGroup && !refMaterials.has(m.p.material)));
    }
    const taken = new Set(matches.map((m) => m.productId));
    for (const s of scored.length ? products : []) {
      if (s.substituteGroup !== ref.substituteGroup || refMaterials.has(s.material) || taken.has(s.id)) continue;
      if (s.availability === "OUT_OF_STOCK") continue;
      const base = scored.find((x) => x.productId === s.id);
      const mat = s.material ? MATERIAL_LABELS[s.material] : null;
      const refMat = ref.material ? MATERIAL_LABELS[ref.material] : null;
      alternatives.push({
        productId: s.id,
        p: s,
        text: base?.text ?? 0,
        score: base?.score ?? 0,
        kind: "alternative",
        needsConfirmation: true,
        distanceKm: base?.distanceKm ?? (locality ? Math.round(distanceKm(locality, s.supplier.locality)) : null),
        reasons: [
          {
            ar: `يؤدي وظيفة مشابهة بمادة مختلفة${mat ? `: ${mat.ar}` : ""}${refMat ? ` بدل ${refMat.ar}` : ""}`,
            en: `Serves a similar purpose in a different material${mat ? `: ${mat.en}` : ""}${refMat ? ` instead of ${refMat.en}` : ""}`,
          },
          ...(base?.reasons.filter((r) => !r.en.startsWith("Product name")) ?? []),
        ],
        warnings: [
          { ar: "ليس مطابقًا تمامًا — راجع المواصفات قبل الشراء", en: "Not identical — review specs before buying" },
          ...(base?.warnings ?? []),
        ],
      });
    }
    alternatives.sort((a, b) => b.score - a.score);
  }

  const strip = ({ p: _p, text: _t, ...rest }: (typeof scored)[number]) => rest;
  return {
    matches: matches.map(strip),
    alternatives: alternatives.slice(0, 4).map(strip),
    products: Object.fromEntries([...matches, ...alternatives].map((s) => [s.productId, s.p])),
  };
}
