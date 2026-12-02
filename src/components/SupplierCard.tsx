import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, MapPin } from "lucide-react";
import type { Dict, Lang } from "@/lib/i18n";
import { fmtNum, fmtPrice } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";
import { DemoBadge } from "./Badges";
import { FavoriteButton } from "./FavoriteButton";
import { SupplierAvatar } from "./SupplierAvatar";

export type SupplierCardData = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  logoColor: string;
  isDemo: boolean;
  locality: { nameAr: string; nameEn: string };
  categories: { category: { slug: string; nameAr: string; nameEn: string; icon: string } }[];
  products: { nameAr: string; nameEn: string; price: number | null }[];
};

export function SupplierCard({ s, lang, t, fav = false }: { s: SupplierCardData; lang: Lang; t: Dict; fav?: boolean }) {
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const prices = s.products.map((p) => p.price).filter((x): x is number => x != null);
  const min = prices.length ? Math.min(...prices) : null;
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  return (
    <article className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-3">
        <SupplierAvatar name={L(s.nameAr, s.nameEn)} color={s.logoColor} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">
            <Link href={`/suppliers/${s.slug}`} className="hover:text-forest-700">{L(s.nameAr, s.nameEn)}</Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {L(s.locality.nameAr, s.locality.nameEn)}
          </p>
        </div>
        <FavoriteButton supplierId={s.id} initial={fav} size="sm" />
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-ink-600">{L(s.descriptionAr, s.descriptionEn)}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.categories.map(({ category: c }) => (
          <span key={c.slug} className="chip bg-forest-50 text-forest-700">
            <CategoryIcon icon={c.icon} className="h-3 w-3" />
            {L(c.nameAr, c.nameEn)}
          </span>
        ))}
        {s.isDemo && <DemoBadge label={t.demoBadge} />}
      </div>
      <ul className="mt-4 space-y-1 border-t border-sand-100 pt-3 text-sm text-ink-600">
        {s.products.slice(0, 3).map((p, i) => (
          <li key={i} className="flex justify-between gap-2">
            <span className="truncate">{L(p.nameAr, p.nameEn)}</span>
            <span className="shrink-0 font-semibold text-ink-800">{fmtPrice(p.price, lang) ?? "—"}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-xs text-ink-400">
          {fmtNum(s.products.length, lang)} {t.supplier.productsCount}
          {min != null && <> · {lang === "ar" ? "يبدأ من" : "from"} {fmtPrice(min, lang)}</>}
        </span>
        <Link href={`/suppliers/${s.slug}`} className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-forest-900">
          {t.supplier.view}
          <Arrow className="h-4 w-4 transition group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
