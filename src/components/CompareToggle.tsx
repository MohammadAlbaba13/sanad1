"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { useCompare, useI18n } from "./Providers";

export function CompareToggle({ productId }: { productId: string }) {
  const { t } = useI18n();
  const { has, toggle } = useCompare();
  const on = has(productId);
  return (
    <button type="button" onClick={() => toggle(productId)} aria-pressed={on} className={`btn px-3 py-2 text-xs ${on ? "bg-forest-600 text-white" : "border border-sand-200 bg-white text-ink-600 hover:bg-sand-100"}`}>
      {on ? <Check className="h-3.5 w-3.5" /> : <GitCompareArrows className="h-3.5 w-3.5" />}
      {on ? t.assistant.selected : t.product.compare}
    </button>
  );
}
