"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { MAX_COMPARE, useCompare, useI18n } from "./Providers";

export function CompareTray() {
  const { t } = useI18n();
  const { ids, clear } = useCompare();
  const path = usePathname();
  if (!ids.length || path.startsWith("/compare")) return null;
  return (
    <div className={`fixed inset-x-0 z-40 flex justify-center px-4 ${path.startsWith("/assistant") ? "bottom-32" : "bottom-4"}`}>
      <div className="flex animate-fadeup items-center gap-2 rounded-2xl border border-forest-200 bg-white p-2 ps-4 shadow-lift">
        <GitCompareArrows className="h-5 w-5 text-forest-600" aria-hidden="true" />
        <span className="text-sm font-semibold">
          {ids.length}/{MAX_COMPARE}
        </span>
        <Link href={`/compare?ids=${ids.join(",")}`} className="btn-primary py-2">
          {t.assistant.compareSelected}
        </Link>
        <button type="button" onClick={clear} className="btn-ghost px-2" aria-label={t.compare.remove}>
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
