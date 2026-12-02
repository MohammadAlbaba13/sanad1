import type { Lang } from "./i18n";

export function fmtPrice(v: number | null | undefined, lang: Lang) {
  if (v == null) return null;
  const n = new Intl.NumberFormat(lang === "ar" ? "ar-PS" : "en-US", { maximumFractionDigits: 2, minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  return `${n} ₪`;
}

export function fmtNum(v: number, lang: Lang) {
  return new Intl.NumberFormat(lang === "ar" ? "ar-PS" : "en-US").format(v);
}

export function fmtDate(d: Date | string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-PS" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d));
}

export function parseSpecs(raw: string): Record<string, { ar: string; en: string }> {
  try {
    const o = JSON.parse(raw);
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
