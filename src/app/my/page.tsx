import Link from "next/link";
import type { Metadata } from "next";
import { Bell, FileText, Heart, UserRound } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { getCurrentUser } from "@/lib/session";
import { fmtDate, fmtNum } from "@/lib/format";
import { toProductDTO } from "@/lib/dto";
import { ProductCard } from "@/components/ProductCard";
import { SupplierCard } from "@/components/SupplierCard";
import { MarkReadButton } from "@/components/MarkReadButton";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.my.title };
}

const STATUS_CLS: Record<string, string> = {
  AWAITING: "bg-amber-50 text-amber-800",
  ANSWERED: "bg-forest-50 text-forest-700",
  COMPLETED: "bg-forest-600 text-white",
  CANCELLED: "bg-sand-200 text-ink-500",
  DRAFT: "bg-sand-100 text-ink-600",
  SENDING: "bg-sand-100 text-ink-600",
};

export default async function MyPage() {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const user = await getCurrentUser();

  const [favs, rfqs, notes] = user
    ? await Promise.all([
        db.favorite.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          include: {
            supplier: { include: { locality: true, categories: { include: { category: true } }, products: { select: { nameAr: true, nameEn: true, price: true } } } },
            product: { include: { category: true, supplier: { include: { locality: true } } } },
          },
        }),
        db.quotationRequest.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "desc" }, include: { supplier: true, product: true } }),
        db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
      ])
    : [[], [], []];

  const favSuppliers = favs.filter((f) => f.supplier).map((f) => f.supplier!);
  const favProducts = favs.filter((f) => f.product).map((f) => f.product!);
  const unread = notes.filter((n) => !n.read).length;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700"><UserRound className="h-7 w-7" /></span>
        <div>
          <h1 className="text-3xl font-extrabold">{t.my.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-500">{t.my.guest}</p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="rfqs">
          <h2 id="rfqs" className="flex items-center gap-2 text-xl font-extrabold"><FileText className="h-5 w-5 text-forest-600" />{t.my.rfqs}</h2>
          {rfqs.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-500">{t.my.noRfq}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {rfqs.map((r) => (
                <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-bold">{r.product ? L(r.product.nameAr, r.product.nameEn) : t.rfq.general}</p>
                    <p className="mt-0.5 text-sm text-ink-500">
                      {t.my.to}{" "}
                      <Link href={`/suppliers/${r.supplier.slug}`} className="font-semibold text-forest-700 hover:underline">{L(r.supplier.nameAr, r.supplier.nameEn)}</Link>
                      {" · "}{t.rfq.quantity}: {fmtNum(r.quantity, lang)} · {r.deliveryLocality}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-400">{t.my.sentOn} {fmtDate(r.createdAt, lang)}</p>
                  </div>
                  <span className={`chip px-3 py-1 ${STATUS_CLS[r.status] ?? STATUS_CLS.DRAFT}`}>{t.status[r.status] ?? r.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="notes">
          <div className="flex items-center justify-between gap-2">
            <h2 id="notes" className="flex items-center gap-2 text-xl font-extrabold">
              <Bell className="h-5 w-5 text-forest-600" />
              {t.my.notifications}
              {unread > 0 && <span className="chip bg-red-500 text-white">{fmtNum(unread, lang)}</span>}
            </h2>
            {unread > 0 && <MarkReadButton />}
          </div>
          {notes.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-sand-300 p-6 text-center text-sm text-ink-500">{t.my.noNotif}</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {notes.map((n) => (
                <li key={n.id} className={`rounded-2xl border p-4 text-sm ${n.read ? "border-sand-200 bg-white" : "border-forest-200 bg-forest-50/60"}`}>
                  <p className="font-bold">{L(n.titleAr, n.titleEn)}</p>
                  <p className="mt-1 leading-6 text-ink-600">{L(n.bodyAr, n.bodyEn)}</p>
                  <p className="mt-1 text-xs text-ink-400">{fmtDate(n.createdAt, lang)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-12" aria-labelledby="favs">
        <h2 id="favs" className="flex items-center gap-2 text-xl font-extrabold"><Heart className="h-5 w-5 text-red-500" />{t.my.favorites}</h2>
        {favs.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-sand-300 p-10 text-center">
            <Heart className="mx-auto h-10 w-10 text-ink-300" />
            <p className="mt-3 font-bold">{t.my.noFav}</p>
            <p className="mt-1 text-sm text-ink-500">{t.my.noFavHint}</p>
            <Link href="/suppliers" className="btn-secondary mt-5">{t.nav.suppliers}</Link>
          </div>
        ) : (
          <div className="mt-4 space-y-8">
            {favSuppliers.length > 0 && (
              <div>
                <h3 className="mb-3 font-bold text-ink-600">{t.my.favSuppliers}</h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {favSuppliers.map((s) => <SupplierCard key={s.id} s={s} lang={lang} t={t} fav />)}
                </div>
              </div>
            )}
            {favProducts.length > 0 && (
              <div>
                <h3 className="mb-3 font-bold text-ink-600">{t.my.favProducts}</h3>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {favProducts.map((p) => <ProductCard key={p.id} p={toProductDTO(p)} fav />)}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
