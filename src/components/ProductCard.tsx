"use client";

import Link from "next/link";
import { MapPin, Package2, Shuffle } from "lucide-react";
import type { ProductDTO } from "@/lib/dto";
import { fmtNum, fmtPrice } from "@/lib/format";
import { AvailabilityBadge, DemoBadge } from "./Badges";
import { CompareToggle } from "./CompareToggle";
import { FavoriteButton } from "./FavoriteButton";
import { useI18n } from "./Providers";
import { RfqButton } from "./RfqDialog";
import { SupplierAvatar } from "./SupplierAvatar";

export function ProductCard({ p, fav = false, distanceKm, children, highlight }: { p: ProductDTO; fav?: boolean; distanceKm?: number | null; children?: React.ReactNode; highlight?: "alt" }) {
  const { lang, t } = useI18n();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const price = fmtPrice(p.price, lang);
  return (
    <article className={`card flex h-full flex-col p-5 transition hover:shadow-lift ${highlight === "alt" ? "border-olive-300 bg-olive-50/30" : ""}`}>
      <div className="flex items-start gap-3">
        <SupplierAvatar name={L(p.supplier.nameAr, p.supplier.nameEn)} color={p.supplier.logoColor} />
        <div className="min-w-0 flex-1">
          <Link href={`/products/${p.id}`} className="line-clamp-2 font-bold leading-snug text-ink-900 hover:text-forest-700">
            {L(p.nameAr, p.nameEn)}
          </Link>
          <Link href={`/suppliers/${p.supplier.slug}`} className="mt-1 block truncate text-sm text-ink-500 hover:text-forest-700">
            {L(p.supplier.nameAr, p.supplier.nameEn)}
          </Link>
        </div>
        <FavoriteButton productId={p.id} initial={fav} size="sm" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <AvailabilityBadge value={p.availability} label={t.avail[p.availability] ?? p.availability} />
        <span className="chip bg-sand-100 text-ink-600">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          {L(p.supplier.locality.nameAr, p.supplier.locality.nameEn)}
          {distanceKm != null && distanceKm > 0 && <span className="text-ink-400">· ~{fmtNum(distanceKm, lang)} {t.common.km}</span>}
        </span>
        {p.isDemo && <DemoBadge label={t.demoBadge} />}
      </div>

      <div className="mt-4 flex items-end justify-between gap-2 border-t border-sand-100 pt-4">
        <div>
          {price ? (
            <p className="text-lg font-extrabold text-forest-700">
              {price}
              <span className="ms-1 text-xs font-semibold text-ink-400">/ {L(p.unitAr, p.unitEn)}</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink-400">{t.product.noPrice}</p>
          )}
          {p.minOrderQty != null && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
              <Package2 className="h-3 w-3" aria-hidden="true" />
              {t.product.moq}: {fmtNum(p.minOrderQty, lang)} {L(p.unitAr, p.unitEn)}
            </p>
          )}
        </div>
      </div>

      {children}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <RfqButton variant="small" supplierId={p.supplier.id} supplierName={{ ar: p.supplier.nameAr, en: p.supplier.nameEn }} product={{ id: p.id, nameAr: p.nameAr, nameEn: p.nameEn, minOrderQty: p.minOrderQty }} />
        <CompareToggle productId={p.id} />
        <Link href={`/alternatives?product=${encodeURIComponent(L(p.nameAr, p.nameEn))}`} className="btn border border-sand-200 bg-white px-3 py-2 text-xs text-ink-600 hover:bg-sand-100">
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          {t.product.alternatives}
        </Link>
      </div>
    </article>
  );
}
