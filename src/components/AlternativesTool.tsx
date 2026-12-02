"use client";

import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, CircleHelp, Equal, SearchX, Shuffle, Target } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ProductDTO } from "@/lib/dto";
import type { AltItem } from "@/lib/alternatives";
import { ProductCard } from "./ProductCard";
import { useI18n } from "./Providers";

type Res = { reference: string | null; exact: AltItem[]; substitutes: AltItem[]; questions: { ar: string; en: string }[]; products: Record<string, ProductDTO> };

export function AlternativesTool({ localities, initialProduct }: { localities: { slug: string; nameAr: string; nameEn: string }[]; initialProduct: string }) {
  const { lang, t } = useI18n();
  const L = (b: { ar: string; en: string }) => (lang === "ar" ? b.ar : b.en);
  const [res, setRes] = useState<Res | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const auto = useRef(false);

  async function run(f: FormData) {
    const product = String(f.get("product") || "").trim();
    if (product.length < 2) {
      setErr(t.common.required);
      return;
    }
    setErr(null);
    setBusy(true);
    try {
      const num = (k: string) => (f.get(k) ? Number(f.get(k)) : null);
      const r = await fetch("/api/alternatives", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ product, specs: String(f.get("specs") || ""), quantity: num("quantity"), maxPrice: num("maxPrice"), localitySlug: String(f.get("locality") || "") || null, acceptSubstitutes: f.get("accept") === "on" }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error();
      setRes(j.data);
    } catch {
      setErr(t.common.error);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (initialProduct && form.current && !auto.current) {
      auto.current = true;
      run(new FormData(form.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProduct]);

  const ref = res?.reference ? res.products[res.reference] : null;

  return (
    <div className="container-x py-10">
      <header className="max-w-2xl">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-olive-100 text-olive-700"><Shuffle className="h-6 w-6" /></span>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{t.alt.title}</h1>
        <p className="mt-2 leading-7 text-ink-500">{t.alt.sub}</p>
      </header>

      <form
        ref={form}
        className="card mt-8 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          run(new FormData(e.currentTarget));
        }}
        noValidate
      >
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="label" htmlFor="alt-product">{t.alt.productName} *</label>
          <input id="alt-product" name="product" defaultValue={initialProduct || (lang === "ar" ? "علب طعام بلاستيك 500 مل" : "PP plastic food container 500 ml")} maxLength={120} placeholder={t.alt.productPh} className="input" aria-invalid={!!err} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="label" htmlFor="alt-specs">{t.alt.specs}</label>
          <input id="alt-specs" name="specs" maxLength={300} placeholder={t.alt.specsPh} className="input" />
        </div>
        <div className="lg:col-span-2">
          <label className="label" htmlFor="alt-q">{t.alt.quantity}</label>
          <input id="alt-q" name="quantity" type="number" min={1} inputMode="numeric" defaultValue={1000} className="input" />
        </div>
        <div className="lg:col-span-2">
          <label className="label" htmlFor="alt-price">{t.alt.budget}</label>
          <input id="alt-price" name="maxPrice" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={0.6} className="input" />
        </div>
        <div className="lg:col-span-2">
          <label className="label" htmlFor="alt-loc">{t.alt.locality}</label>
          <select id="alt-loc" name="locality" defaultValue="hebron" className="input">
            <option value="">{t.dir.allLocalities}</option>
            {localities.map((l) => <option key={l.slug} value={l.slug}>{lang === "ar" ? l.nameAr : l.nameEn}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink-700 sm:col-span-2 lg:col-span-4">
          <input type="checkbox" name="accept" defaultChecked className="h-4 w-4 rounded border-sand-300 accent-forest-600" />
          {t.alt.acceptSubs}
        </label>
        <button type="submit" disabled={busy} className="btn-primary sm:col-span-2">
          <Shuffle className="h-4 w-4" />
          {busy ? t.common.loading : t.alt.find}
        </button>
        {err && <p className="text-sm text-red-600 sm:col-span-2 lg:col-span-6" role="alert">{err}</p>}
      </form>

      {busy && !res && <div className="mt-8 grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-56" />)}</div>}

      {res && !ref && (
        <div className="card mt-8 flex flex-col items-center p-10 text-center">
          <SearchX className="h-10 w-10 text-ink-300" />
          <p className="mt-3 font-bold">{t.alt.noRef}</p>
        </div>
      )}

      {res && ref && (
        <div className={`mt-10 space-y-10 transition ${busy ? "opacity-50" : ""}`}>
          <section className="grid gap-5 lg:grid-cols-3">
            <div>
              <h2 className="mb-3 flex items-center gap-2 font-extrabold"><Target className="h-4 w-4 text-ink-500" />{t.alt.reference}</h2>
              <ProductCard p={ref} />
            </div>
            <div className="card p-5 lg:col-span-2">
              <h2 className="flex items-center gap-2 font-extrabold"><CircleHelp className="h-4 w-4 text-olive-600" />{t.alt.questions}</h2>
              <ul className="mt-4 space-y-2.5">
                {res.questions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm leading-6 text-ink-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive-100 text-[11px] font-bold text-olive-700">{i + 1}</span>
                    {L(q)}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <Group title={t.alt.exact} note={t.alt.exactNote} items={res.exact} products={res.products} />
          <Group title={t.alt.substitutes} note={t.alt.substitutesNote} items={res.substitutes} products={res.products} alt />
        </div>
      )}
    </div>
  );
}

function Group({ title, note, items, products, alt }: { title: string; note: string; items: AltItem[]; products: Record<string, ProductDTO>; alt?: boolean }) {
  const { lang, t } = useI18n();
  const L = (b: { ar: string; en: string } | null) => (b ? (lang === "ar" ? b.ar : b.en) : "—");
  return (
    <section>
      <h2 className="flex items-center gap-2 text-xl font-extrabold">{alt ? <Shuffle className="h-5 w-5 text-olive-600" /> : <CheckCircle2 className="h-5 w-5 text-forest-600" />}{title}</h2>
      <p className="mt-1 text-sm text-ink-500">{note}</p>
      {items.length === 0 ? (
        <p className="mt-4 rounded-xl bg-sand-100 p-4 text-sm text-ink-500">{t.alt.none}</p>
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((it) => (
            <ProductCard key={it.productId} p={products[it.productId]} distanceKm={it.distanceKm} highlight={alt ? "alt" : undefined}>
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {it.needsConfirmation && <span className="chip bg-olive-100 text-olive-700">{t.alt.needsConfirm}</span>}
                  {it.priceDiffPct != null && it.priceDiffPct !== 0 && (
                    <span className={`chip ${it.priceDiffPct < 0 ? "bg-forest-50 text-forest-700" : "bg-amber-50 text-amber-800"}`}>
                      {it.priceDiffPct < 0 ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                      {Math.abs(it.priceDiffPct)}% {it.priceDiffPct < 0 ? t.alt.cheaper : t.alt.pricier}
                    </span>
                  )}
                  {it.withinBudget === true && <span className="chip bg-forest-50 text-forest-700">{t.alt.withinBudget}</span>}
                  {it.withinBudget === false && <span className="chip bg-amber-50 text-amber-800">{t.alt.overBudget}</span>}
                  {it.belowMoq && <span className="chip bg-amber-50 text-amber-800"><AlertTriangle className="h-3 w-3" />{t.alt.belowMoq}</span>}
                </div>
                <p className="text-xs leading-5 text-ink-600">{L(it.explanation)}</p>
                <details className="rounded-xl bg-sand-50 p-3 text-xs">
                  <summary className="cursor-pointer font-bold text-ink-600">{t.alt.differences}</summary>
                  <table className="mt-2 w-full">
                    <tbody>
                      {it.diffs.map((d) => (
                        <tr key={d.key} className="border-t border-sand-200 first:border-0">
                          <th scope="row" className="py-1.5 pe-2 text-start font-semibold text-ink-500">{L(d.label)}</th>
                          <td className="py-1.5 text-ink-400 line-through decoration-ink-300/50">{d.same ? "" : L(d.ref)}</td>
                          <td className="py-1.5 font-semibold text-ink-800">{d.same ? <span className="inline-flex items-center gap-1 text-forest-700"><Equal className="h-3 w-3" />{t.alt.same}</span> : L(d.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </div>
            </ProductCard>
          ))}
        </div>
      )}
    </section>
  );
}
