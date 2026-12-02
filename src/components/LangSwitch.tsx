"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useI18n } from "./Providers";

export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await fetch("/api/lang", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: lang === "ar" ? "en" : "ar" }) });
          router.refresh();
        })
      }
      className={`btn-ghost px-3 ${className}`}
      lang={lang === "ar" ? "en" : "ar"}
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      {t.common.langSwitch}
    </button>
  );
}
