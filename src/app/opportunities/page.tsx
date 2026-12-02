import Link from "next/link";
import type { Metadata } from "next";
import { CalendarClock, Info, MapPin, Sparkles, Wallet, Package2 } from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { fmtDate, fmtPrice } from "@/lib/format";
import { CategoryIcon } from "@/components/CategoryIcon";
import { DemoBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.opp.title };
}

const TYPE_CLS: Record<string, string> = { SOURCING: "bg-forest-50 text-forest-700", COLLABORATION: "bg-olive-50 text-olive-700", OFFER: "bg-sky-50 text-sky-700" };

export default async function OpportunitiesPage() {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const opps = await db.opportunity.findMany({ where: { status: "OPEN" }, orderBy: { deadline: "asc" }, include: { category: true } });
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.opp.title}</h1>
      <p className="mt-2 text-ink-500">{t.opp.sub}</p>
      <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand-100 p-3 text-sm text-ink-600"><Info className="mt-0.5 h-4 w-4 shrink-0" />{t.opp.soon}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {opps.map((o) => {
          const budget = o.budgetMin != null && o.budgetMax != null ? `${fmtPrice(o.budgetMin, lang)} – ${fmtPrice(o.budgetMax, lang)}` : null;
          const query = `${L(o.titleAr, o.titleEn)} ${lang === "ar" ? "في" : "in"} ${L(o.localityAr, o.localityEn)}`;
          return (
            <article key={o.id} className="card flex flex-col p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`chip ${TYPE_CLS[o.type] ?? TYPE_CLS.SOURCING}`}>{(t.opp as Record<string, string>)[o.type] ?? o.type}</span>
                <span className="chip bg-sand-100 text-ink-600"><CategoryIcon icon={o.category.icon} className="h-3 w-3" />{L(o.category.nameAr, o.category.nameEn)}</span>
                {o.isDemo && <DemoBadge label={t.demoBadge} />}
              </div>
              <h2 className="mt-4 text-lg font-bold">{L(o.titleAr, o.titleEn)}</h2>
              <p className="mt-2 text-sm leading-7 text-ink-600">{L(o.descriptionAr, o.descriptionEn)}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-1.5 text-ink-600"><MapPin className="h-4 w-4 text-ink-400" />{L(o.localityAr, o.localityEn)}</div>
                {o.deadline && <div className="flex items-center gap-1.5 text-ink-600"><CalendarClock className="h-4 w-4 text-ink-400" /><span className="sr-only">{t.opp.deadline}</span>{fmtDate(o.deadline, lang)}</div>}
                {o.quantity && <div className="flex items-center gap-1.5 text-ink-600"><Package2 className="h-4 w-4 text-ink-400" />{o.quantity}</div>}
                {budget && <div className="flex items-center gap-1.5 text-ink-600"><Wallet className="h-4 w-4 text-ink-400" />{budget}</div>}
              </dl>
              {o.type !== "OFFER" && (
                <Link href={`/assistant?q=${encodeURIComponent(query)}`} className="btn-secondary mt-5 self-start">
                  <Sparkles className="h-4 w-4" />
                  {t.opp.match}
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
