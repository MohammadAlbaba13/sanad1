import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { getFavoriteSets } from "@/lib/favorites";
import { fmtNum } from "@/lib/format";
import { parseDirectoryQuery, searchProducts, searchSuppliers, type DirectoryQuery } from "@/lib/search";
import { toProductDTO } from "@/lib/dto";
import { SupplierCard } from "@/components/SupplierCard";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.dir.title };
}

function href(q: DirectoryQuery, patch: Partial<DirectoryQuery>) {
  const m = { ...q, ...patch };
  const p = new URLSearchParams();
  if (m.q) p.set("q", m.q);
  if (m.category) p.set("category", m.category);
  if (m.locality) p.set("locality", m.locality);
  if (m.maxPrice) p.set("maxPrice", String(m.maxPrice));
  if (m.sort && m.sort !== "relevance") p.set("sort", m.sort);
  if (m.view === "products") p.set("view", "products");
  if (m.page && m.page > 1) p.set("page", String(m.page));
  const s = p.toString();
  return `/suppliers${s ? `?${s}` : ""}`;
}

export default async function SuppliersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const q = parseDirectoryQuery(await searchParams);
  const [categories, localities, favs] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.locality.findMany({ orderBy: { nameAr: "asc" } }),
    getFavoriteSets(),
  ]);
  const isProducts = q.view === "products";
  const result = isProducts ? await searchProducts(q) : await searchSuppliers(q);
  const hasFilters = !!(q.q || q.category || q.locality || q.maxPrice);
  const Prev = lang === "ar" ? ChevronRight : ChevronLeft;
  const Next = lang === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div className="container-x py-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{t.dir.title}</h1>
        <p className="mt-2 text-ink-500">{t.dir.sub}</p>
      </header>

      <form action="/suppliers" method="get" className="card mt-8 p-4 sm:p-5" role="search">
        {isProducts && <input type="hidden" name="view" value="products" />}
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <label htmlFor="q" className="sr-only">{t.dir.search}</label>
            <input id="q" name="q" defaultValue={q.q} maxLength={120} placeholder={t.dir.search} className="input ps-10" />
          </div>
          <button type="submit" className="btn-primary lg:w-32">{t.dir.apply}</button>
        </div>
        <details className="group mt-3 lg:open:block" open>
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink-600 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {t.dir.filters}
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:mt-0 lg:grid-cols-4">
            <div>
              <label htmlFor="category" className="label">{t.dir.category}</label>
              <select id="category" name="category" defaultValue={q.category ?? ""} className="input">
                <option value="">{t.dir.allCategories}</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{L(c.nameAr, c.nameEn)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="locality" className="label">{t.dir.locality}</label>
              <select id="locality" name="locality" defaultValue={q.locality ?? ""} className="input">
                <option value="">{t.dir.allLocalities}</option>
                {localities.map((l) => <option key={l.slug} value={l.slug}>{L(l.nameAr, l.nameEn)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="maxPrice" className="label">{t.dir.maxPrice}</label>
              <input id="maxPrice" name="maxPrice" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={q.maxPrice ?? ""} className="input" />
            </div>
            <div>
              <label htmlFor="sort" className="label">{t.dir.sort}</label>
              <select id="sort" name="sort" defaultValue={q.sort} className="input">
                <option value="relevance">{t.dir.sortRelevance}</option>
                <option value="price_asc">{t.dir.sortPriceAsc}</option>
                <option value="price_desc">{t.dir.sortPriceDesc}</option>
                <option value="updated">{t.dir.sortUpdated}</option>
              </select>
            </div>
          </div>
        </details>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-sand-200 bg-white p-1" role="tablist">
          {(["suppliers", "products"] as const).map((v) => (
            <Link key={v} role="tab" aria-selected={q.view === v} href={href(q, { view: v, page: 1 })} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${q.view === v ? "bg-forest-600 text-white" : "text-ink-600 hover:bg-sand-100"}`}>
              {v === "suppliers" ? t.dir.suppliersTab : t.dir.productsTab}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm text-ink-500">
          <span aria-live="polite"><strong className="text-ink-800">{fmtNum(result.total, lang)}</strong> {t.dir.results}</span>
          {hasFilters && <Link href={href({ view: q.view }, {})} className="font-semibold text-forest-700 hover:underline">{t.dir.reset}</Link>}
        </div>
      </div>

      {result.total === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <SearchX className="h-12 w-12 text-ink-300" aria-hidden="true" />
          <p className="mt-4 text-lg font-bold">{t.dir.empty}</p>
          <p className="mt-1 text-sm text-ink-500">{t.dir.emptyHint}</p>
          <Link href={href({ view: q.view }, {})} className="btn-secondary mt-6">{t.dir.reset}</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isProducts
            ? (result.items as Awaited<ReturnType<typeof searchProducts>>["items"]).map((p) => <ProductCard key={p.id} p={toProductDTO(p)} fav={favs.products.has(p.id)} />)
            : (result.items as Awaited<ReturnType<typeof searchSuppliers>>["items"]).map((s) => <SupplierCard key={s.id} s={s} lang={lang} t={t} fav={favs.suppliers.has(s.id)} />)}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="pagination">
          {result.page > 1 ? <Link className="btn-secondary" href={href(q, { page: result.page - 1 })}><Prev className="h-4 w-4" />{t.dir.prev}</Link> : <span className="btn-secondary pointer-events-none opacity-40"><Prev className="h-4 w-4" />{t.dir.prev}</span>}
          <span className="px-3 text-sm text-ink-500">{t.dir.page} {fmtNum(result.page, lang)} {t.dir.of} {fmtNum(result.pages, lang)}</span>
          {result.page < result.pages ? <Link className="btn-secondary" href={href(q, { page: result.page + 1 })}>{t.dir.next}<Next className="h-4 w-4" /></Link> : <span className="btn-secondary pointer-events-none opacity-40">{t.dir.next}<Next className="h-4 w-4" /></span>}
        </nav>
      )}
    </div>
  );
}
