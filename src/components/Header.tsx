import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { getDict } from "@/lib/lang";
import { Logo } from "./Logo";
import { LangSwitch } from "./LangSwitch";
import { MobileNav } from "./MobileNav";

export async function Header() {
  const { lang, t } = await getDict();
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#how", label: t.nav.how },
    { href: "/suppliers", label: t.nav.suppliers },
    { href: "/opportunities", label: t.nav.opportunities },
    { href: "/about", label: t.nav.about },
  ];
  const extra = [
    { href: "/assistant", label: t.nav.assistant },
    { href: "/alternatives", label: t.nav.alternatives },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0 rounded-lg" aria-label={t.brand}>
          <Logo lang={lang} />
        </Link>
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-ink-600 transition hover:bg-sand-100 hover:text-forest-700">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <LangSwitch className="hidden sm:inline-flex" />
          <Link href="/my" className="btn-ghost hidden px-3 sm:inline-flex" aria-label={t.nav.my}>
            <Heart className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{t.nav.my}</span>
          </Link>
          <Link href="/login" className="btn-ghost hidden whitespace-nowrap px-3 md:inline-flex">
            {t.nav.login}
          </Link>
          <Link href="/demo" className="btn-primary hidden whitespace-nowrap sm:inline-flex">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t.nav.start}
          </Link>
          <MobileNav links={[...links, ...extra, { href: "/my", label: t.nav.my }, { href: "/login", label: t.nav.login }]} />
        </div>
      </div>
    </header>
  );
}
