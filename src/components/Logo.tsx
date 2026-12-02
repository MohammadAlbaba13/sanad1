/**
 * SANAD mark: two hands/arches leaning on each other (mutual support) that
 * together form a rising sprout (growth), with three nodes (connection).
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#1f5f45" />
      <path d="M13 35c0-9 4.5-15 11-18" stroke="#d4dba4" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M35 35c0-9-4.5-15-11-18" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M24 17c0-4 2.6-7 6.5-7.5C30.6 13.6 28 16.6 24 17Z" fill="#b8c46f" />
      <circle cx="13" cy="35" r="3" fill="#d4dba4" />
      <circle cx="35" cy="35" r="3" fill="#ffffff" />
      <circle cx="24" cy="17" r="2.6" fill="#ffffff" />
    </svg>
  );
}

export function Logo({ lang }: { lang: "ar" | "en" }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold text-forest-700">{lang === "ar" ? "سَنَد" : "SANAD"}</span>
        <span className="mt-0.5 text-[10px] font-bold tracking-[0.2em] text-olive-600">{lang === "ar" ? "SANAD" : "سَنَد"}</span>
      </span>
    </span>
  );
}
