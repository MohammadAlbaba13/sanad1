import Link from "next/link";
import type { Metadata } from "next";
import { GitCompareArrows } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { fmtDate, fmtNum, fmtPrice, parseSpecs } from "@/lib/format";
import { SPEC_LABELS } from "@/lib/specs";
import { AvailabilityBadge, DemoBadge } from "@/components/Badges";
import { RfqButton } from "@/components/RfqDialog";
import { CompareRemove } from "@/components/CompareRemove";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.compare.title };
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const ids = ((await searchParams).ids ?? "").split(",").map((s) => s.trim()).filter((s) => s && s.length <= 40).slice(0, 3);
  const rows = ids.length ? await db.product.findMany({ where: { id: { in: ids } }, include: { supplier: { include: { locality: true } } } }) : [];
  const products = ids.map((id) => rows.find((r) => r.id === id)).filter((x): x is (typeof rows)[number] => !!x);
  const specs = products.map((p) => parseSpecs(p.specs));
  const specKeys = Array.from(new Set(specs.flatMap((s) => Object.keys(s))));
  const prices = products.map((p) => p.price).filter((x): x is number => x != null);
  const minPrice = prices.length > 1 ? Math.min(...prices) : null;

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.compare.title}</h1>
      <p className="mt-2 text-ink-500">{t.compare.sub}</p>

      {products.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center p-12 text-center">
          <GitCompareArrows className="h-12 w-12 text-ink-300" />
          <p className="mt-4 text-lg font-bold">{t.compare.empty}</p>
          <p className="mt-1 text-sm text-ink-500">{t.compare.emptyHint}</p>
          <div className="mt-6 flex gap-2">
            <Link href="/assistant" className="btn-primary">{t.nav.assistant}</Link>
            <Link href="/suppliers?view=products" className="btn-secondary">{t.dir.productsTab}</Link>
          </div>
        </div>
      ) : (
        <div className="card mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-sand-200">
                <th scope="col" className="w-40 p-4 text-start text-ink-500">{t.compare.field}</th>
                {products.map((p) => (
                  <th key={p.id} scope="col" className="p-4 text-start align-top">
                    <Link href={`/products/${p.id}`} className="font-bold leading-snug text-ink-900 hover:text-forest-700">{L(p.nameAr, p.nameEn)}</Link>
                    <div className="mt-2 flex flex-wrap gap-1">{p.isDemo && <DemoBadge label={t.demoBadge} />}</div>
                    <div className="mt-2"><CompareRemove id={p.id} ids={ids} /></div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              <Row label={t.product.supplier}>{products.map((p) => <Link key={p.id} href={`/suppliers/${p.supplier.slug}`} className="font-semibold text-forest-700 hover:underline">{L(p.supplier.nameAr, p.supplier.nameEn)}</Link>)}</Row>
              <Row label={t.dir.locality}>{products.map((p) => <span key={p.id}>{L(p.supplier.locality.nameAr, p.supplier.locality.nameEn)}</span>)}</Row>
              <Row label={t.product.price}>
                {products.map((p) => (
                  <span key={p.id} className={`font-extrabold ${p.price != null && p.price === minPrice ? "text-forest-700" : "text-ink-800"}`}>
                    {fmtPrice(p.price, lang) ? `${fmtPrice(p.price, lang)} / ${L(p.unitAr, p.unitEn)}` : <span className="font-normal text-ink-400">{t.product.noPrice}</span>}
                    {p.price != null && p.price === minPrice && <span className="ms-2 chip bg-forest-50 text-forest-700">{lang === "ar" ? "الأقل سعرًا" : "Lowest"}</span>}
                  </span>
                ))}
              </Row>
              <Row label={t.product.moq}>{products.map((p) => <span key={p.id}>{p.minOrderQty != null ? `${fmtNum(p.minOrderQty, lang)} ${L(p.unitAr, p.unitEn)}` : "—"}</span>)}</Row>
              <Row label={t.product.availability}>{products.map((p) => <AvailabilityBadge key={p.id} value={p.availability} label={t.avail[p.availability]} />)}</Row>
              {specKeys.map((k) => (
                <Row key={k} label={L(SPEC_LABELS[k]?.ar ?? k, SPEC_LABELS[k]?.en ?? k)}>
                  {specs.map((s, i) => <span key={i}>{s[k] ? L(s[k].ar, s[k].en) : <span className="text-ink-300">—</span>}</span>)}
                </Row>
              ))}
              <Row label={t.supplier.lastUpdate}>{products.map((p) => <span key={p.id} className="text-ink-500">{fmtDate(p.updatedAt, lang)}</span>)}</Row>
              <Row label="">
                {products.map((p) => (
                  <RfqButton key={p.id} variant="small" supplierId={p.supplier.id} supplierName={{ ar: p.supplier.nameAr, en: p.supplier.nameEn }} product={{ id: p.id, nameAr: p.nameAr, nameEn: p.nameEn, minOrderQty: p.minOrderQty }} />
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode[] }) {
  return (
    <tr>
      <th scope="row" className="bg-sand-50/60 p-4 text-start font-semibold text-ink-500">{label}</th>
      {children.map((c, i) => <td key={i} className="p-4 align-top">{c}</td>)}
    </tr>
  );
}
