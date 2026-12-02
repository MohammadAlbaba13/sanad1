import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarClock, Mail, MapPin, PhoneOff, ShieldAlert, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { getFavoriteSets } from "@/lib/favorites";
import { fmtDate } from "@/lib/format";
import { toProductDTO } from "@/lib/dto";
import { ProductCard } from "@/components/ProductCard";
import { SupplierAvatar } from "@/components/SupplierAvatar";
import { DemoBadge } from "@/components/Badges";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FavoriteButton } from "@/components/FavoriteButton";
import { RfqButton } from "@/components/RfqDialog";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  if (slug.length > 80) return null;
  return db.supplier.findUnique({
    where: { slug },
    include: { locality: true, categories: { include: { category: true } }, products: { include: { category: true }, orderBy: { nameAr: "asc" } } },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { lang } = await getDict();
  const s = await load((await params).slug);
  return { title: s ? (lang === "ar" ? s.nameAr : s.nameEn) : undefined };
}

export default async function SupplierPage({ params }: { params: Promise<{ slug: string }> }) {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const s = await load((await params).slug);
  if (!s) notFound();
  const favs = await getFavoriteSets();
  const verified = s.verificationStatus === "VERIFIED";

  return (
    <div className="container-x py-10">
      <nav className="text-sm text-ink-500" aria-label="breadcrumb">
        <Link href="/suppliers" className="hover:text-forest-700">{t.dir.title}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink-800">{L(s.nameAr, s.nameEn)}</span>
      </nav>

      <section className="card mt-5 overflow-hidden">
        <div className="h-24 sm:h-32" style={{ background: `linear-gradient(120deg, ${s.logoColor}, ${s.logoColor}cc 60%, #b8c46f)` }} />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <span className="rounded-2xl ring-4 ring-white"><SupplierAvatar name={L(s.nameAr, s.nameEn)} color={s.logoColor} size="lg" /></span>
              <div className="pb-1">
                <h1 className="text-2xl font-extrabold sm:text-3xl">{L(s.nameAr, s.nameEn)}</h1>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-500">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {L(s.locality.nameAr, s.locality.nameEn)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FavoriteButton supplierId={s.id} initial={favs.suppliers.has(s.id)} />
              <RfqButton supplierId={s.id} supplierName={{ ar: s.nameAr, en: s.nameEn }} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {s.categories.map(({ category: c }) => (
              <Link key={c.slug} href={`/suppliers?category=${c.slug}`} className="chip bg-forest-50 text-forest-700 hover:bg-forest-100">
                <CategoryIcon icon={c.icon} className="h-3 w-3" />
                {L(c.nameAr, c.nameEn)}
              </Link>
            ))}
            {s.isDemo && <DemoBadge label={t.demoBadge} />}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-sm font-bold text-ink-500">{t.supplier.about}</h2>
              <p className="mt-2 leading-8 text-ink-700">{L(s.descriptionAr, s.descriptionEn)}</p>
              {s.isDemo && (
                <p className="mt-4 rounded-xl bg-olive-50 p-3 text-sm leading-6 text-olive-700">{t.demoBanner}</p>
              )}
            </div>
            <dl className="space-y-3 rounded-2xl bg-sand-50 p-5 text-sm">
              <div>
                <dt className="font-bold text-ink-500">{t.supplier.serviceArea}</dt>
                <dd className="mt-0.5">{L(s.serviceAreaAr ?? "—", s.serviceAreaEn ?? "—")}</dd>
              </div>
              <div>
                <dt className="font-bold text-ink-500">{t.supplier.verification}</dt>
                <dd className={`mt-0.5 flex items-center gap-1.5 ${verified ? "text-forest-700" : "text-ink-600"}`}>
                  {verified ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4 text-ink-400" />}
                  {verified ? t.supplier.verified : s.verificationStatus === "PENDING" ? t.supplier.pending : t.supplier.notVerified}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink-500">{t.supplier.contact}</dt>
                <dd className="mt-0.5 space-y-1">
                  {s.email && (
                    <span className="flex items-center gap-1.5" dir="ltr">
                      <Mail className="h-4 w-4 text-ink-400" /> {s.email}
                    </span>
                  )}
                  {s.isDemo && <span className="block text-xs text-ink-400">{t.supplier.demoContact}</span>}
                  {!s.phone && (
                    <span className="flex items-center gap-1.5 text-xs text-ink-400">
                      <PhoneOff className="h-3.5 w-3.5" /> {t.supplier.noPhone}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink-500">{t.supplier.lastUpdate}</dt>
                <dd className="mt-0.5 flex items-center gap-1.5"><CalendarClock className="h-4 w-4 text-ink-400" />{fmtDate(s.updatedAt, lang)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">{t.supplier.products}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {s.products.map((p) => (
            <ProductCard key={p.id} p={toProductDTO({ ...p, supplier: s })} fav={favs.products.has(p.id)} />
          ))}
        </div>
      </section>
    </div>
  );
}
