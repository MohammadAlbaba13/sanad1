/** Arabic-aware text normalization used for search and matching. */
const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(TASHKEEL, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/(\d)[.,](\d)/g, "$1\u2024$2") // protect decimals
    .replace(/[^\p{L}\p{N}\s\u2024]/gu, " ")
    .replace(/\u2024/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP = new Set([
  "في", "من", "الى", "على", "عن", "مع", "او", "و", "ان", "هل", "انا", "لي", "عليّ", "علي", "ابحث", "احتاج", "اريد", "بدي",
  "مورد", "موردين", "المورد", "الموردين", "معتاد", "المعتاد", "يستطيع", "توفير", "اقترح", "اقترحوا", "محلي", "محليه", "بديل", "بدايل", "البدايل", "الي", "حاليا", "نحتاج", "يحتاج", "عندي", "لمحل", "لمطعم", "بدي", "ابغى", "نبحث", "مطلوب", "اشتري", "شراء", "بميزانيه", "ميزانيه", "سعر", "بسعر", "حوالي", "منطقه", "قريبه", "قريب", "بميزانيه", "ميزانيه", "مناسبه", "مناسب", "بكميات", "كميات", "تجاريه",
  "the", "a", "an", "for", "in", "of", "to", "and", "with", "need", "looking", "i", "supplier", "suppliers", "near", "budget", "shekel", "shekels", "nis", "ils", "شيكل", "شواكل", "my", "usual", "can", "cant", "provide", "suggest", "local",
]);

/** Strip the Arabic definite article and common prefixes for loose matching. */
function stem(t: string): string {
  let w = t;
  if (w.length > 4 && (w.startsWith("وال") || w.startsWith("بال") || w.startsWith("لل") || w.startsWith("كال"))) w = w.slice(w.startsWith("لل") ? 2 : 3);
  else if (w.length > 3 && w.startsWith("ال")) w = w.slice(2);
  if (w.length > 4 && (w.endsWith("ات") || w.endsWith("ين") || w.endsWith("ون"))) w = w.slice(0, -2);
  if (w.length > 3 && w.endsWith("ه")) w = w.slice(0, -1);
  return w;
}

export function tokens(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t) && !/^\d+$/.test(t))
    .map(stem)
    .filter((t) => t.length > 1);
}

/** Fraction of query tokens that appear (as prefix/substring) in the haystack. */
export function tokenMatch(queryTokens: string[], haystack: string): number {
  if (!queryTokens.length) return 0;
  let hit = 0;
  for (const t of queryTokens) {
    // also try without a leading attached preposition (ب ل ك و ف): "لعبوات" → "عبوات"
    if (haystack.includes(t) || (t.length > 3 && "بلكوف".includes(t[0]) && haystack.includes(t.slice(1)))) hit++;
  }
  return hit / queryTokens.length;
}

export function buildSearchText(...parts: (string | null | undefined)[]): string {
  const base = normalize(parts.filter(Boolean).join(" "));
  // include stemmed tokens too so "العلب" and "علب" both match
  const stems = base.split(" ").map(stem).join(" ");
  return `${base} ${stems}`;
}

/** Original-script words of a request minus stop words — for display only. */
export function displayWords(input: string, exclude: string[] = []): string {
  const ex = exclude.map(normalize);
  return input
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => {
      const n = normalize(w);
      if (n.length < 2 || STOP.has(n) || /^\d+$/.test(n)) return false;
      const bare = n.replace(/^(ال|بال|وال|لل)/, "");
      return !ex.some((e) => e === n || e === bare || e.split(" ").includes(bare) || e.split(" ").includes(n));
    })
    .slice(0, 5)
    .join(" ");
}
