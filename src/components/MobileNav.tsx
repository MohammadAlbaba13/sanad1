"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "./Providers";
import { LangSwitch } from "./LangSwitch";

export function MobileNav({ links }: { links: { href: string; label: string }[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button type="button" className="btn-ghost px-2.5" aria-label={t.nav.menu} aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.nav.menu}>
          <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 end-0 flex w-[min(20rem,85vw)] animate-fadeup flex-col bg-white p-5 shadow-lift">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-extrabold text-forest-700">{t.nav.menu}</span>
              <button type="button" className="btn-ghost px-2.5" aria-label={t.nav.close} onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1" aria-label="mobile">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-3 py-3 font-semibold text-ink-700 hover:bg-sand-100">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 pt-6">
              <LangSwitch className="justify-center border border-sand-200" />
              <Link href="/demo" className="btn-primary">
                <Sparkles className="h-4 w-4" />
                {t.tryPlatform}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
