/**
 * Deterministic request understanding (DEMO MODE).
 * Extracts product, category, locality, quantity, budget and preferences from
 * an Arabic or English request without any external AI service.
 * The live AI mode (src/lib/ai.ts) returns the same `Intent` shape.
 */
import { displayWords, normalize, tokens } from "./normalize";

export type Intent = {
  product: string | null;
  categorySlug: string | null;
  localitySlug: string | null;
  nearby: boolean;
  quantity: number | null;
  budget: number | null;
  budgetVague: boolean;
  wantsAlternatives: boolean;
  foodRelated: boolean;
  keywords: string[];
};

export type LocalityRef = { slug: string; nameAr: string; nameEn: string };

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  packaging: ["تغليف", "عبوات", "عبوه", "علب", "علبه", "اكياس", "كيس", "كرتون", "كراتين", "صناديق", "صواني", "صحون", "packaging", "container", "containers", "box", "boxes", "bags", "tray"],
  food: ["اغذيه", "غذائيه", "زيت", "زيتون", "طحين", "سميد", "خضار", "زعتر", "لبنه", "جبنه", "تمر", "تمور", "فريكه", "food", "flour", "oil", "dates", "vegetables", "cheese"],
  textiles: ["ملابس", "قماش", "اقمشه", "نسيج", "خياطه", "تطريز", "قمصان", "زي", "يونيفورم", "مراييل", "clothing", "clothes", "fabric", "textile", "uniform", "uniforms", "tshirt", "garments"],
  tech: ["تكنولوجيا", "الكترونيات", "حاسوب", "كمبيوتر", "لابتوب", "كاميرات", "شبكه", "كاشير", "نقاط بيع", "laptop", "computer", "pos", "cctv", "network", "electronics"],
  printing: ["طباعه", "ملصقات", "ستيكر", "كروت", "بطاقات", "تصميم", "مطبعه", "printing", "labels", "stickers", "cards", "design"],
  manufacturing: ["تصنيع", "حرف", "زجاج", "خزف", "سيراميك", "نجاره", "خشب", "رفوف", "معادن", "حداده", "manufacturing", "glass", "ceramics", "wood", "shelves", "metal", "crafts"],
  logistics: ["نقل", "شحن", "توصيل", "تخزين", "مستودع", "تبريد", "delivery", "shipping", "logistics", "storage", "transport"],
  professional: ["محاسبه", "محاسب", "تسويق", "استشارات", "ضرائب", "قانوني", "accounting", "marketing", "consulting", "bookkeeping"],
};

const ALT_WORDS = ["بديل", "بدائل", "بديله", "غير متوفر", "لا يستطيع", "لا يقدر", "انقطع", "توقف", "نفد", "مقطوع", "alternative", "alternatives", "substitute", "unavailable", "can't", "cannot", "out of stock"];
const NEAR_WORDS = ["قريب", "قريبه", "قريبه من", "بالقرب", "حول", "near", "nearby", "close to", "around"];
const VAGUE_BUDGET = ["ميزانيه مناسبه", "سعر مناسب", "رخيص", "اقتصادي", "ارخص", "بسعر معقول", "affordable", "cheap", "reasonable", "budget"];
const FOOD_WORDS = ["غذائي", "غذائيه", "طعام", "اكل", "وجبات", "مطعم", "مطاعم", "حلويات", "food", "meal", "restaurant"];

const n = (arr: string[]) => arr.map(normalize);
const CAT_N = Object.fromEntries(Object.entries(CATEGORY_KEYWORDS).map(([k, v]) => [k, n(v)]));

export function parseIntent(raw: string, localities: LocalityRef[]): Intent {
  const text = normalize(raw);
  const padded = ` ${text} `;

  // category: highest keyword hit count; packaging wins ties when food+packaging ("تغليف غذائي")
  let categorySlug: string | null = null;
  let best = 0;
  for (const [slug, words] of Object.entries(CAT_N)) {
    let score = 0;
    for (const w of words) if (text.includes(w)) score += w.length > 4 ? 2 : 1;
    if (slug === "packaging" && score) score += 0.5;
    if (score > best) {
      best = score;
      categorySlug = slug;
    }
  }

  // locality: longest name match wins (Arabic or English)
  let localitySlug: string | null = null;
  let longest = 0;
  for (const l of localities) {
    for (const name of [normalize(l.nameAr), l.nameEn.toLowerCase()]) {
      const re = new RegExp(`(^|\\s)[بلو]?${escapeRe(name)}(\\s|$)`);
      if ((re.test(text) || padded.includes(` ${name} `)) && name.length > longest) {
        longest = name.length;
        localitySlug = l.slug;
      }
    }
  }

  const has = (words: string[]) => n(words).some((w) => text.includes(w));

  // numbers: quantity vs budget by nearby unit words
  let quantity: number | null = null;
  let budget: number | null = null;
  const numRe = /(\d+(?:[.,]\d+)?)\s*(الف|ألف|k)?\s*(\S+)?/g;
  for (const m of text.matchAll(numRe)) {
    let v = parseFloat(m[1].replace(",", "."));
    if (m[2]) v *= 1000;
    const unit = m[3] ?? "";
    const before = text.slice(Math.max(0, (m.index ?? 0) - 14), m.index ?? 0);
    if (/شيكل|شواكل|ش|nis|ils|shekel|₪/.test(unit) || /ميزانيه|budget|بسعر|سعر/.test(before)) budget = v;
    else if (quantity == null) quantity = v;
  }

  const words = tokens(raw).filter((t) => !localities.some((l) => normalize(l.nameAr).includes(t) || l.nameEn.toLowerCase() === t));

  return {
    product: words.length ? displayWords(raw, [...localities.flatMap((l) => [l.nameAr, l.nameEn]), "شيكل", "shekel", "budget"]) || null : null,
    categorySlug,
    localitySlug,
    nearby: has(NEAR_WORDS),
    quantity,
    budget,
    budgetVague: budget == null && has(VAGUE_BUDGET),
    wantsAlternatives: has(ALT_WORDS),
    foodRelated: has(FOOD_WORDS),
    keywords: words,
  };
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Short clarifying question when essential info is missing. */
export function followUpFor(intent: Intent): { ar: string; en: string } | null {
  if (!intent.categorySlug && intent.keywords.length === 0)
    return { ar: "ما المنتج أو الخدمة التي يحتاجها مشروعك؟", en: "What product or service does your business need?" };
  if (!intent.localitySlug)
    return { ar: "في أي مدينة أو منطقة تفضّل أن يكون المورد؟ سأرتّب النتائج حسب القرب.", en: "Which city or area do you prefer? I'll rank results by distance." };
  if (intent.quantity == null && intent.categorySlug === "packaging")
    return { ar: "كم الكمية التقريبية التي تحتاجها؟ يساعد ذلك على استبعاد موردين بحد أدنى أعلى.", en: "Roughly what quantity do you need? It helps exclude suppliers with higher minimums." };
  return null;
}
