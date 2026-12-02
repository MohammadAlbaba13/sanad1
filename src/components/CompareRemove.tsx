"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCompare, useI18n } from "./Providers";

export function CompareRemove({ id, ids }: { id: string; ids: string[] }) {
  const { t } = useI18n();
  const { has, toggle } = useCompare();
  const router = useRouter();
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-400 hover:text-red-600"
      onClick={() => {
        if (has(id)) toggle(id);
        const next = ids.filter((x) => x !== id);
        router.push(next.length ? `/compare?ids=${next.join(",")}` : "/compare");
      }}
    >
      <X className="h-3 w-3" />
      {t.compare.remove}
    </button>
  );
}
