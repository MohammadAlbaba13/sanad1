"use client";

import Link from "next/link";
import { AlertTriangle, Bot, CheckCircle2, CircleHelp, Database, FlaskConical, Info, Lightbulb, RotateCcw, SendHorizontal, Shuffle, Sparkles, User } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AssistantResult } from "@/lib/assistant";
import { fmtNum, fmtPrice } from "@/lib/format";
import { ProductCard } from "./ProductCard";
import { useI18n } from "./Providers";

type Turn = { id: number; text: string; status: "loading" | "done" | "error"; result?: AssistantResult; error?: string };

export function AssistantChat({ initialQuery, favProducts }: { initialQuery: string; favProducts: string[] }) {
  const { lang, t } = useI18n();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);
  const favSet = new Set(favProducts);

  const send = useCallback(
    async (text: string) => {
      const msg = text.trim();
      if (!msg || busy) return;
      if (msg.length > 500) return;
      const id = Date.now();
      setTurns((cur) => [...cur, { id, text: msg, status: "loading" }]);
      setInput("");
      setBusy(true);
      try {
        const res = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: msg }) });
        const json = await res.json();
        if (!res.ok || !json.ok) throw new Error(res.status === 429 ? t.assistant.rateLimited : t.assistant.error);
        setTurns((cur) => cur.map((x) => (x.id === id ? { ...x, status: "done", result: json.data } : x)));
      } catch (e) {
        setTurns((cur) => cur.map((x) => (x.id === id ? { ...x, status: "error", error: e instanceof Error ? e.message : t.assistant.error } : x)));
      } finally {
        setBusy(false);
      }
    },
    [busy, t],
  );

  useEffect(() => {
    if (initialQuery && !started.current) {
      started.current = true;
      send(initialQuery);
    }
  }, [initialQuery, send]);

  useEffect(() => {
    if (turns.length) bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns]);

  return (
    <div className="container-x py-8 sm:py-10">
      <header className="mx-auto max-w-3xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-600 text-white shadow-lift">
          <Bot className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{t.assistant.title}</h1>
        <p className="mt-3 leading-7 text-ink-500">{t.assistant.sub}</p>
      </header>

      <div className="mx-auto mt-8 max-w-5xl space-y-8 pb-40">
        {turns.length === 0 && (
          <div className="card mx-auto max-w-3xl p-6">
            <p className="flex items-center gap-2 text-sm font-bold text-ink-600"><Lightbulb className="h-4 w-4 text-olive-500" />{t.assistant.examples}</p>
            <div className="mt-4 grid gap-2">
              {[t.assistant.ex1, t.assistant.ex2, t.assistant.ex3].map((ex) => (
                <button key={ex} type="button" onClick={() => send(ex)} className="rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-start text-sm font-semibold text-ink-700 transition hover:border-forest-300 hover:bg-forest-50">
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((turn) => (
          <div key={turn.id} className="space-y-4">
            <div className="flex justify-end">
              <div className="flex max-w-[85%] items-start gap-2.5">
                <p className="rounded-2xl rounded-se-sm bg-forest-600 px-4 py-3 leading-7 text-white shadow-card">{turn.text}</p>
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand-200 text-ink-600"><User className="h-4 w-4" /></span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-600 text-white"><Bot className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                {turn.status === "loading" && <Thinking label={t.assistant.thinking} />}
                {turn.status === "error" && (
                  <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{turn.error}</span>
                    <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => send(turn.text)}><RotateCcw className="h-3.5 w-3.5" />{t.common.retry}</button>
                  </div>
                )}
                {turn.status === "done" && turn.result && <ResultView r={turn.result} favSet={favSet} onAsk={send} />}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-sand-50/95 backdrop-blur">
        <form
          className="container-x flex max-w-5xl items-end gap-2 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <label htmlFor="assistant-input" className="sr-only">{t.assistant.placeholder}</label>
          <textarea
            id="assistant-input"
            rows={1}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={t.assistant.placeholder}
            className="input max-h-32 min-h-[48px] resize-none py-3"
          />
          {turns.length > 0 && (
            <button type="button" onClick={() => setTurns([])} className="btn-ghost hidden h-12 sm:inline-flex" title={t.assistant.newChat}>
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button type="submit" disabled={busy || input.trim().length < 2} className="btn-primary h-12 px-5">
            <SendHorizontal className={`h-4 w-4 ${lang === "ar" ? "rotate-180" : ""}`} />
            <span className="hidden sm:inline">{t.assistant.send}</span>
          </button>
        </form>
        <p className="container-x max-w-5xl pb-2 text-center text-[11px] text-ink-400">{t.assistant.disclaimer}</p>
      </div>
    </div>
  );
}

function Thinking({ label }: { label: string }) {
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm text-ink-500">
        <Sparkles className="h-4 w-4 animate-pulse text-olive-500" />
        {label}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="card space-y-3 p-5">
            <div className="flex gap-3"><div className="skeleton h-12 w-12" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-3 w-1/2" /></div></div>
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-8 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultView({ r, favSet, onAsk }: { r: AssistantResult; favSet: Set<string>; onAsk: (s: string) => void }) {
  const { lang, t } = useI18n();
  const L = (b: { ar: string; en: string }) => (lang === "ar" ? b.ar : b.en);
  const modeLabel = r.mode === "LIVE" ? t.assistant.modeLive : r.mode === "FALLBACK" ? t.assistant.modeFallback : t.assistant.modeDemo;
  const chips: [string, string][] = [];
  if (r.intent.product) chips.push([t.assistant.product, r.intent.product]);
  if (r.labels.category) chips.push([t.assistant.category, L(r.labels.category)]);
  if (r.labels.locality) chips.push([t.assistant.locality, L(r.labels.locality)]);
  if (r.intent.quantity != null) chips.push([t.assistant.quantity, fmtNum(r.intent.quantity, lang)]);
  if (r.intent.budget != null) chips.push([t.assistant.budget, fmtPrice(r.intent.budget, lang) ?? ""]);
  if (r.intent.wantsAlternatives) chips.push([t.assistant.alternativesWanted, "✓"]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink-700">{t.assistant.understood}</p>
          <span className={`chip ${r.mode === "LIVE" ? "bg-forest-50 text-forest-700 ring-1 ring-forest-200" : "bg-olive-50 text-olive-700 ring-1 ring-olive-200"}`}>
            {r.mode === "LIVE" ? <Sparkles className="h-3 w-3" /> : <FlaskConical className="h-3 w-3" />}
            {modeLabel}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map(([k, v]) => (
            <span key={k} className="rounded-lg bg-sand-100 px-2.5 py-1 text-xs"><span className="text-ink-500">{k}: </span><span className="font-bold text-ink-800">{v}</span></span>
          ))}
        </div>
        {r.followUp && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />
            <span><strong>{t.assistant.followUp}: </strong>{L(r.followUp)}</span>
          </div>
        )}
      </div>

      {r.matches.length === 0 && r.alternatives.length === 0 ? (
        <div className="card flex flex-col items-center p-8 text-center">
          <Info className="h-10 w-10 text-ink-300" />
          <p className="mt-3 font-bold">{t.assistant.noResults}</p>
          <p className="mt-1 text-sm text-ink-500">{t.assistant.noResultsHint}</p>
          <Link href="/suppliers" className="btn-secondary mt-5">{t.nav.suppliers}</Link>
        </div>
      ) : (
        <>
          {r.matches.length > 0 && (
            <section>
              <h3 className="mb-3 flex items-center gap-2 font-extrabold"><Database className="h-4 w-4 text-forest-600" />{t.assistant.results}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {r.matches.map((m) => (
                  <ProductCard key={m.productId} p={r.products[m.productId]} fav={favSet.has(m.productId)} distanceKm={m.distanceKm}>
                    <Reasons reasons={m.reasons} warnings={m.warnings} />
                  </ProductCard>
                ))}
              </div>
            </section>
          )}
          {r.alternatives.length > 0 && (
            <section>
              <h3 className="mb-1 flex items-center gap-2 font-extrabold"><Shuffle className="h-4 w-4 text-olive-600" />{t.assistant.alternatives}</h3>
              <p className="mb-3 text-sm text-ink-500">{t.alt.substitutesNote}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {r.alternatives.map((m) => (
                  <ProductCard key={m.productId} p={r.products[m.productId]} fav={favSet.has(m.productId)} distanceKm={m.distanceKm} highlight="alt">
                    <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-olive-100 px-2.5 py-0.5 text-[11px] font-bold text-olive-700">
                      <Lightbulb className="h-3 w-3" />{t.assistant.suggestion}
                    </span>
                    <Reasons reasons={m.reasons} warnings={m.warnings} />
                  </ProductCard>
                ))}
              </div>
            </section>
          )}
          {!r.intent.wantsAlternatives && r.alternatives.length === 0 && r.intent.categorySlug === "packaging" && (
            <button type="button" onClick={() => onAsk(lang === "ar" ? "المورد المعتاد لا يستطيع توفير علب الطعام البلاستيك. اقترح عليّ بدائل محلية." : "My usual supplier can't provide plastic food containers. Suggest local alternatives.")} className="btn-secondary">
              <Shuffle className="h-4 w-4" />
              {lang === "ar" ? "المورد المعتاد غير متوفر؟ اقترح بدائل" : "Usual supplier unavailable? Suggest alternatives"}
            </button>
          )}
        </>
      )}
    </div>
  );
}

function Reasons({ reasons, warnings }: { reasons: { ar: string; en: string }[]; warnings: { ar: string; en: string }[] }) {
  const { lang, t } = useI18n();
  const L = (b: { ar: string; en: string }) => (lang === "ar" ? b.ar : b.en);
  return (
    <details className="group mt-3 rounded-xl bg-sand-50 p-3 text-xs" open>
      <summary className="cursor-pointer list-none font-bold text-ink-600">{t.assistant.why}</summary>
      <ul className="mt-2 space-y-1.5">
        {reasons.slice(0, 4).map((x, i) => (
          <li key={i} className="flex items-start gap-1.5 text-ink-700"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-500" />{L(x)}</li>
        ))}
        {warnings.map((x, i) => (
          <li key={`w${i}`} className="flex items-start gap-1.5 text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{L(x)}</li>
        ))}
      </ul>
      <p className="mt-2 flex items-center gap-1 text-[10px] text-ink-400"><Database className="h-3 w-3" />{t.assistant.facts}</p>
    </details>
  );
}
