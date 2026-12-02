import Link from "next/link";
import { Mail } from "lucide-react";
import { getDict } from "@/lib/lang";
import { Logo } from "./Logo";

export async function Footer() {
  const { lang, t } = await getDict();
  // Contact details are configurable by the administrator via environment variables.
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@example.com";
  return (
    <footer className="mt-24 border-t border-sand-200 bg-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo lang={lang} />
          <p className="mt-4 max-w-md text-sm leading-7 text-ink-500">{t.tagline}</p>
          <p className="mt-4 max-w-md rounded-xl bg-sand-100 p-3 text-xs leading-6 text-ink-600">{t.footer.independent}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold">{t.footer.platform}</h3>
          <ul className="space-y-2 text-sm text-ink-500">
            <li><Link className="hover:text-forest-700" href="/suppliers">{t.nav.suppliers}</Link></li>
            <li><Link className="hover:text-forest-700" href="/assistant">{t.nav.assistant}</Link></li>
            <li><Link className="hover:text-forest-700" href="/alternatives">{t.nav.alternatives}</Link></li>
            <li><Link className="hover:text-forest-700" href="/opportunities">{t.nav.opportunities}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold">{t.footer.company}</h3>
          <ul className="space-y-2 text-sm text-ink-500">
            <li><Link className="hover:text-forest-700" href="/about">{t.nav.about}</Link></li>
            <li><Link className="hover:text-forest-700" href="/privacy">{t.footer.privacy}</Link></li>
            <li><Link className="hover:text-forest-700" href="/terms">{t.footer.terms}</Link></li>
            <li>
              <a className="inline-flex items-center gap-1.5 hover:text-forest-700" href={`mailto:${email}`}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                {t.footer.contact}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-200 py-5 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} {t.brand}. {t.footer.rights}
      </div>
    </footer>
  );
}
