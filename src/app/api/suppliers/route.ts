import { ok, handleError } from "@/lib/api";
import { parseDirectoryQuery, searchProducts, searchSuppliers } from "@/lib/search";

/** GET /api/suppliers?q=&category=&locality=&maxPrice=&sort=&page=&view=suppliers|products */
export async function GET(req: Request) {
  try {
    const sp = Object.fromEntries(new URL(req.url).searchParams);
    const q = parseDirectoryQuery(sp);
    if (q.view === "products") {
      const r = await searchProducts(q);
      return ok({ ...r, items: r.items.map(({ searchText: _s, ...p }) => p) });
    }
    const r = await searchSuppliers(q);
    return ok({ ...r, items: r.items.map(({ searchText: _s, email: _e, phone: _p, ...s }) => ({ ...s, products: s.products.map(({ searchText: _x, ...p }) => p) })) });
  } catch (e) {
    return handleError(e);
  }
}
