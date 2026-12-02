import { db } from "./db";
import { PAGE_SIZE } from "./constants";
import { tokens, tokenMatch } from "./normalize";

export type DirectoryQuery = {
  q?: string;
  category?: string;
  locality?: string;
  maxPrice?: number;
  sort?: "relevance" | "price_asc" | "price_desc" | "updated";
  view?: "suppliers" | "products";
  page?: number;
};

export function parseDirectoryQuery(sp: Record<string, string | string[] | undefined>): DirectoryQuery {
  const s = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.slice(0, 120) || undefined;
  };
  const maxPrice = Number(s("maxPrice"));
  const page = Number(s("page"));
  const sort = s("sort");
  return {
    q: s("q"),
    category: s("category"),
    locality: s("locality"),
    maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
    sort: sort === "price_asc" || sort === "price_desc" || sort === "updated" ? sort : "relevance",
    view: s("view") === "products" ? "products" : "suppliers",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

const supplierInclude = {
  locality: true,
  categories: { include: { category: true } },
  products: { select: { id: true, nameAr: true, nameEn: true, price: true, searchText: true, categoryId: true } },
} as const;

/**
 * Category/locality/price filters run in the database; keyword relevance is
 * scored in memory over the filtered set. For large production datasets swap
 * the keyword step for PostgreSQL full-text search (see README).
 */
export async function searchSuppliers(q: DirectoryQuery) {
  const qt = q.q ? tokens(q.q) : [];
  const rows = await db.supplier.findMany({
    where: {
      ...(q.category ? { categories: { some: { category: { slug: q.category } } } } : {}),
      ...(q.locality ? { locality: { slug: q.locality } } : {}),
      ...(q.maxPrice ? { products: { some: { price: { lte: q.maxPrice } } } } : {}),
    },
    include: supplierInclude,
  });
  let scored = rows.map((s) => {
    const text = qt.length ? Math.max(tokenMatch(qt, s.searchText), ...s.products.map((p) => tokenMatch(qt, p.searchText))) : 1;
    const prices = s.products.map((p) => p.price).filter((x): x is number => x != null);
    return { s, text, minPrice: prices.length ? Math.min(...prices) : null };
  });
  if (qt.length) scored = scored.filter((x) => x.text >= 0.5);
  sortBy(scored, q.sort, (x) => x.minPrice, (x) => x.s.updatedAt, (x) => x.text);
  return paginate(scored.map((x) => x.s), q.page ?? 1);
}

export async function searchProducts(q: DirectoryQuery) {
  const qt = q.q ? tokens(q.q) : [];
  const rows = await db.product.findMany({
    where: {
      ...(q.category ? { category: { slug: q.category } } : {}),
      ...(q.locality ? { supplier: { locality: { slug: q.locality } } } : {}),
      ...(q.maxPrice ? { price: { lte: q.maxPrice } } : {}),
    },
    include: { supplier: { include: { locality: true } }, category: true },
  });
  let scored = rows.map((p) => ({ p, text: qt.length ? tokenMatch(qt, p.searchText) : 1 }));
  if (qt.length) scored = scored.filter((x) => x.text >= 0.5);
  sortBy(scored, q.sort, (x) => x.p.price, (x) => x.p.updatedAt, (x) => x.text + (x.p.availability === "IN_STOCK" ? 0.1 : x.p.availability === "OUT_OF_STOCK" ? -0.2 : 0));
  return paginate(scored.map((x) => x.p), q.page ?? 1);
}

function sortBy<T>(arr: T[], sort: DirectoryQuery["sort"], price: (x: T) => number | null, updated: (x: T) => Date, rel: (x: T) => number) {
  if (sort === "price_asc") arr.sort((a, b) => (price(a) ?? Infinity) - (price(b) ?? Infinity));
  else if (sort === "price_desc") arr.sort((a, b) => (price(b) ?? -Infinity) - (price(a) ?? -Infinity));
  else if (sort === "updated") arr.sort((a, b) => updated(b).getTime() - updated(a).getTime());
  else arr.sort((a, b) => rel(b) - rel(a) || updated(b).getTime() - updated(a).getTime());
}

function paginate<T>(items: T[], page: number) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const p = Math.min(page, pages);
  return { items: items.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE), total, page: p, pages };
}
