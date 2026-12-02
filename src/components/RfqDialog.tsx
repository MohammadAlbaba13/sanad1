"use client";

import Link from "next/link";
import { CheckCircle2, FileText, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n, useToast } from "./Providers";

type Props = {
  supplierId: string;
  supplierName: { ar: string; en: string };
  product?: { id: string; nameAr: string; nameEn: string; minOrderQty: number | null };
  defaultLocality?: string;
  variant?: "primary" | "secondary" | "small";
};

export function RfqButton(props: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const cls = props.variant === "small" ? "btn-primary px-3 py-2 text-xs" : props.variant === "secondary" ? "btn-secondary" : "btn-primary";
  return (
    <>
      <button type="button" className={cls} onClick={() => setOpen(true)}>
        <FileText className={props.variant === "small" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden="true" />
        {t.supplier.requestQuote}
      </button>
      {open && <RfqDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function RfqDialog({ supplierId, supplierName, product, defaultLocality, onClose }: Props & { onClose: () => void }) {
  const { lang, t } = useI18n();
  const toast = useToast();
  const id = useId();
  const first = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      supplierId,
      productId: product?.id,
      quantity: Number(f.get("quantity")),
      specifications: String(f.get("specifications") || ""),
      budget: f.get("budget") ? Number(f.get("budget")) : undefined,
      deliveryLocality: String(f.get("deliveryLocality") || ""),
      notes: String(f.get("notes") || ""),
    };
    const errs: Record<string, string> = {};
    if (!body.quantity || body.quantity < 1) errs.quantity = t.common.required;
    if (!body.deliveryLocality.trim()) errs.deliveryLocality = t.common.required;
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const res = await fetch("/api/rfq", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      setDone(true);
      toast("success", t.rfq.success);
    } catch {
      toast("error", t.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby={`${id}-t`}>
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-lg animate-fadeup overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift sm:rounded-3xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={`${id}-t`} className="text-xl font-extrabold">{t.rfq.title}</h2>
            <p className="mt-1 text-sm text-ink-500">{lang === "ar" ? supplierName.ar : supplierName.en}</p>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost px-2" aria-label={t.rfq.cancel}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-forest-500" aria-hidden="true" />
            <p className="mt-4 text-lg font-bold">{t.rfq.success}</p>
            <p className="mt-1 text-sm text-ink-500">{t.rfq.successBody}</p>
            <p className="mt-3 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{t.status.AWAITING}</p>
            <div className="mt-6 flex justify-center gap-2">
              <Link href="/my" className="btn-primary">{t.rfq.viewMy}</Link>
              <button type="button" className="btn-secondary" onClick={onClose}>{t.nav.close}</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <p className="rounded-xl bg-olive-50 p-3 text-xs leading-6 text-olive-700">{t.rfq.sub}</p>
            <div className="rounded-xl bg-sand-100 px-3 py-2 text-sm">
              <span className="font-semibold text-ink-500">{t.rfq.product}: </span>
              {product ? (lang === "ar" ? product.nameAr : product.nameEn) : t.rfq.general}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor={`${id}-q`}>{t.rfq.quantity} *</label>
                <input ref={first} id={`${id}-q`} name="quantity" type="number" min={1} max={10000000} inputMode="numeric" defaultValue={product?.minOrderQty ?? ""} className="input" aria-invalid={!!errors.quantity} />
                {errors.quantity && <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>}
              </div>
              <div>
                <label className="label" htmlFor={`${id}-b`}>{t.rfq.budget}</label>
                <input id={`${id}-b`} name="budget" type="number" min={0} step="0.01" inputMode="decimal" className="input" />
              </div>
            </div>
            <div>
              <label className="label" htmlFor={`${id}-d`}>{t.rfq.delivery} *</label>
              <input id={`${id}-d`} name="deliveryLocality" maxLength={80} defaultValue={defaultLocality ?? (lang === "ar" ? "الخليل" : "Hebron")} className="input" aria-invalid={!!errors.deliveryLocality} />
              {errors.deliveryLocality && <p className="mt-1 text-xs text-red-600">{errors.deliveryLocality}</p>}
            </div>
            <div>
              <label className="label" htmlFor={`${id}-s`}>{t.rfq.specs}</label>
              <textarea id={`${id}-s`} name="specifications" rows={2} maxLength={1000} className="input" />
            </div>
            <div>
              <label className="label" htmlFor={`${id}-n`}>{t.rfq.notes}</label>
              <textarea id={`${id}-n`} name="notes" rows={2} maxLength={1000} className="input" />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? t.rfq.sending : t.rfq.submit}</button>
              <button type="button" className="btn-secondary" onClick={onClose}>{t.rfq.cancel}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
