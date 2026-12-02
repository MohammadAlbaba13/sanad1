"use client";

import { AlertTriangle } from "lucide-react";
import { useI18n } from "@/components/Providers";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <AlertTriangle className="h-14 w-14 text-amber-500" />
      <h1 className="mt-5 text-2xl font-extrabold">{t.common.error}</h1>
      <button type="button" onClick={reset} className="btn-primary mt-8">{t.common.retry}</button>
    </div>
  );
}
