"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { dictionaries, type Dict, type Lang } from "@/lib/i18n";

/* ----------------------------------------------------------------- i18n */
const I18nCtx = createContext<{ lang: Lang; t: Dict }>({ lang: "ar", t: dictionaries.ar });
export const useI18n = () => useContext(I18nCtx);

/* ---------------------------------------------------------------- toast */
type Toast = { id: number; kind: "success" | "error"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

/* -------------------------------------------------------------- compare */
type CompareCtxT = { ids: string[]; toggle: (id: string) => void; clear: () => void; has: (id: string) => boolean };
const CompareCtx = createContext<CompareCtxT>({ ids: [], toggle: () => {}, clear: () => {}, has: () => false });
export const useCompare = () => useContext(CompareCtx);
const COMPARE_KEY = "sanad_compare";
export const MAX_COMPARE = 3;

export function Providers({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(COMPARE_KEY);
      if (raw) setIds(JSON.parse(raw).slice(0, MAX_COMPARE));
    } catch {}
  }, []);
  const persist = (next: string[]) => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    } catch {}
    return next;
  };
  const compare = useMemo<CompareCtxT>(
    () => ({
      ids,
      has: (id) => ids.includes(id),
      toggle: (id) => setIds((cur) => persist(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(-MAX_COMPARE))),
      clear: () => setIds(persist([])),
    }),
    [ids],
  );

  const i18n = useMemo(() => ({ lang, t: dictionaries[lang] }), [lang]);

  return (
    <I18nCtx.Provider value={i18n}>
      <ToastCtx.Provider value={push}>
        <CompareCtx.Provider value={compare}>
          {children}
          <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
            {toasts.map((t) => (
              <div key={t.id} role="status" className="pointer-events-auto flex animate-fadeup items-center gap-2.5 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white shadow-lift">
                {t.kind === "success" ? <CheckCircle2 className="h-5 w-5 text-forest-300" /> : <AlertCircle className="h-5 w-5 text-red-300" />}
                <span>{t.text}</span>
                <button aria-label="close" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="ms-2 opacity-60 hover:opacity-100">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </CompareCtx.Provider>
      </ToastCtx.Provider>
    </I18nCtx.Provider>
  );
}
