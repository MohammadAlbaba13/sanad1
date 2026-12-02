import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarClock, MapPin, Package2, Shuffle } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { getFavoriteSets } from "@/lib/favorites";
import { fmtDate, fmtNum, fmtPrice, parseSpecs } from "@/lib/format";
import { SPEC_LABELS } from "@/lib/specs";
import { AvailabilityBadge, DemoBadge } from "@/components/Badges";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FavoriteButton } from "@/components/FavoriteButton";
import { RfqButton } from "@/components/RfqDialog";
import { CompareToggle } from "@/components/CompareToggle";
import { SupplierAvatar } from "@/components/SupplierAvatar";

export const dynamic = "force-dynamic";

const load = (id: string) =>
  id.length > 40 ? null : db.product.findUnique({ where: { id }, include: { category: true, supplier: { include: { locality: true } } } });

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { lang } = await getDict();
  const p = await load((await params).id);
  return { title: p ? (lang === "ar" ? p.nameAr : p.nameEn) : undefined };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const p = await load((await params).id);
  if (!p) notFound();
  const favs = await getFavoriteSets();
  const specs = parseSpecs(p.specs);
  const price = fmtPrice(p.price, lang);

  return (
    <div className="container-x py-10">
      <nav className="text-sm text-ink-500" aria-label="breadcrumb">
        <Link href="/suppliers?view=products" className="hover:text-forest-700">{t.dir.productsTab}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink-800">{L(p.nameAr, p.nameEn)}</span>
      </nav>

      <div className="mt-5 grid gap-6 lg:grid-cols-3">
        <section className="card p-6 sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-forest-50 text-forest-700"><CategoryIcon icon={p.category.icon} className="h-3 w-3" />{L(p.category.nameAr, p.category.nameEn)}</span>
            <AvailabilityBadge value={p.availability} label={t.avail[p.availability] ?? p.availability} />
            {p.isDemo && <DemoBadge label={t.demoBadge} />}
          </div>
          <div className="mt-4 flex items-start justify-between gap-4">
            <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{L(p.nameAr, p.nameEn)}</h1>
            <FavoriteButton productId={p.id} initial={favs.products.has(p.id)} />
          </div>
          <p className="mt-3 leading-8 text-ink-600">{L(p.descriptionAr, p.descriptionEn)}</p>

          <h2 className="mt-8 text-sm font-bold text-ink-500">{t.product.specs}</h2>
          {Object.keys(specs).length ? (
            <dl className="mt-3 divide-y divide-sand-100 rounded-2xl border border-sand-200">
              {Object.entries(specs).map(([k, v]) => (
                <div key={k} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
                  <dt className="font-semibold text-ink-500">{L(SPEC_LABELS[k]?.ar ?? k, SPEC_LABELS[k]?.en ?? k)}</dt>
                  <dd className="text-ink-800">{L(v.ar, v.en)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-ink-400">{t.product.notProvided}</p>
          )}
          <p className="mt-6 flex items-center gap-1.5 text-xs text-ink-400">
            <CalendarClock className="h-4 w-4" />
            {t.supplier.lastUpdate}: {fmtDate(p.updatedAt, lang)}
          </p>
        </section>

        <aside className="space-y-5">
          <div className="card p-6">
            <p className="text-sm font-bold text-ink-500">{t.product.price}</p>
            {price ? (
              <p className="mt-1 text-3xl font-extrabold text-forest-700">{price}<span className="ms-1 text-sm font-semibold text-ink-400">/ {L(p.unitAr, p.unitEn)}</span></p>
            ) : (
              <p className="mt-1 font-semibold text-ink-400">{t.product.noPrice}</p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-600">
              <Package2 className="h-4 w-4 text-ink-400" />
              {t.product.moq}: {p.minOrderQty != null ? `${fmtNum(p.minOrderQty, lang)} ${L(p.unitAr, p.unitEn)}` : t.product.notProvided}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <RfqButton supplierId={p.supplier.id} supplierName={{ ar: p.supplier.nameAr, en: p.supplier.nameEn }} product={{ id: p.id, nameAr: p.nameAr, nameEn: p.nameEn, minOrderQty: p.minOrderQty }} />
              <Link href={`/alternatives?product=${encodeURIComponent(L(p.nameAr, p.nameEn))}`} className="btn-secondary"><Shuffle className="h-4 w-4" />{t.product.alternatives}</Link>
              <CompareToggle productId={p.id} />
            </div>
          </div>
          <Link href={`/suppliers/${p.supplier.slug}`} className="card flex items-center gap-3 p-5 transition hover:shadow-lift">
            <SupplierAvatar name={L(p.supplier.nameAr, p.supplier.nameEn)} color={p.supplier.logoColor} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-500">{t.product.supplier}</p>
              <p className="truncate font-bold">{L(p.supplier.nameAr, p.supplier.nameEn)}</p>
              <p className="flex items-center gap-1 text-xs text-ink-500"><MapPin className="h-3 w-3" />{L(p.supplier.locality.nameAr, p.supplier.locality.nameEn)}</p>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
