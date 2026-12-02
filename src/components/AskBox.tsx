"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { useI18n } from "./Providers";

/** Landing-page entry to the assistant. Submits to /assistant?q=… */
export function AskBox() {
  const { lang, t } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const go = (text: string) => text.trim() && router.push(`/assistant?q=${encodeURIComponent(text.trim())}`);
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift sm:flex-row"
      >
        <label htmlFor="askbox" className="sr-only">{t.aiDemo.title}</label>
        <input id="askbox" value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder={t.aiDemo.placeholder} className="min-w-0 flex-1 rounded-xl px-4 py-3 text-ink-800 outline-none placeholder:text-ink-400" />
        <button type="submit" className="btn-primary btn-lg">
          <Sparkles className="h-4 w-4" />
          {t.aiDemo.go}
          <Arrow className="h-4 w-4" />
        </button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {[t.assistant.ex1, t.assistant.ex2, t.assistant.ex3].map((ex) => (
          <button key={ex} type="button" onClick={() => go(ex)} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-start text-xs font-semibold text-forest-50 transition hover:bg-white/20">
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
