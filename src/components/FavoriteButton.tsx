"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useI18n, useToast } from "./Providers";

export function FavoriteButton({ supplierId, productId, initial = false, size = "md" }: { supplierId?: string; productId?: string; initial?: boolean; size?: "sm" | "md" }) {
  const { t } = useI18n();
  const toast = useToast();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const next = !on;
    setOn(next); // optimistic
    try {
      const res = await fetch("/api/favorites", {
        method: next ? "POST" : "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ supplierId, productId }),
      });
      if (!res.ok) throw new Error();
      toast("success", next ? t.fav.added : t.fav.removed);
    } catch {
      setOn(!next);
      toast("error", t.common.error);
    } finally {
      setBusy(false);
    }
  }

  const label = on ? t.fav.remove : t.fav.add;
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border transition ${size === "sm" ? "h-8 w-8" : "h-10 w-10"} ${
        on ? "border-red-200 bg-red-50 text-red-600" : "border-sand-200 bg-white text-ink-400 hover:border-red-200 hover:text-red-500"
      }`}
    >
      <Heart className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
