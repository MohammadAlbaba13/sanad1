"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "./Providers";

export function MarkReadButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="text-xs font-semibold text-forest-700 hover:underline"
      onClick={async () => {
        setBusy(true);
        await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
        router.refresh();
        setBusy(false);
      }}
    >
      {t.my.markRead}
    </button>
  );
}
