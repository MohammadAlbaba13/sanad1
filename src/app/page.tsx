import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  GitCompareArrows,
  Handshake,
  HeartHandshake,
  Layers,
  MapPinned,
  MessageSquareText,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Sprout,
  Store,
} from "lucide-react";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { getFavoriteSets } from "@/lib/favorites";
import { HeroVisual } from "@/components/HeroVisual";
import { AskBox } from "@/components/AskBox";
import { SupplierCard } from "@/components/SupplierCard";
import { CategoryIcon } from "@/components/CategoryIcon";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { lang, t } = await getDict();
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  const [categories, featured, favs] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } }),
    db.supplier.findMany({
      where: { slug: { in: ["nasaq-packaging", "waraq-akhdar", "qasab-eco", "nawl-textile", "sindyan-olive", "shabaka-tech"] } },
      include: { locality: true, categories: { include: { category: true } }, products: { select: { nameAr: true, nameEn: true, price: true } } },
    }),
    getFavoriteSets(),
  ]);

  const steps = [
    { icon: MessageSquareText, title: t.how.s1, body: t.how.s1d },
    { icon: Search, title: t.how.s2, body: t.how.s2d },
    { icon: Handshake, title: t.how.s3, body: t.how.s3d },
  ];
  const benefits = [
    { icon: MapPinned, title: t.benefits.b1, body: t.benefits.b1d },
    { icon: Shuffle, title: t.benefits.b2, body: t.benefits.b2d },
    { icon: GitCompareArrows, title: t.benefits.b3, body: t.benefits.b3d },
    { icon: Layers, title: t.benefits.b4, body: t.benefits.b4d },
    { icon: HeartHandshake, title: t.benefits.b5, body: t.benefits.b5d },
    { icon: Store, title: t.benefits.b6, body: t.benefits.b6d },
  ];
  const pillars = [
    { icon: Sprout, title: t.impact.p1, body: t.impact.p1d },
    { icon: ShieldCheck, title: t.impact.p2, body: t.impact.p2d },
    { icon: Handshake, title: t.impact.p3, body: t.impact.p3d },
  ];

  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-forest-100/60 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-12 sm:py-20 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fadeup">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white px-3 py-1 text-xs font-bold text-forest-700 shadow-card">
              <Sparkles className="h-3.5 w-3.5 text-olive-500" aria-hidden="true" />
              {t.hero.eyebrow}
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.3] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.25]">
              {lang === "ar" ? (
                <>
                  مشروعك يستحق أن يستمر، <span className="text-forest-600">مهما كانت التحديات.</span>
                </>
              ) : (
                <>
                  Your business deserves to keep going, <span className="text-forest-600">whatever the challenges.</span>
                </>
              )}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-600">{t.hero.body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/suppliers" className="btn-primary btn-lg">
                <Search className="h-5 w-5" aria-hidden="true" />
                {t.hero.cta1}
              </Link>
              <Link href="/assistant" className="btn-secondary btn-lg">
                <Bot className="h-5 w-5" aria-hidden="true" />
                {t.hero.cta2}
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-ink-500">
              <span className="h-2 w-2 rounded-full bg-olive-400" />
              {t.hero.note}{" "}
              <Link href="/demo" className="font-bold text-forest-700 underline-offset-4 hover:underline">
                {t.tryPlatform}
              </Link>
            </p>
          </div>
          <HeroVisual lang={lang} />
        </div>
      </section>

      {/* ------------------------------------------------------ Categories */}
      <section className="border-y border-sand-200 bg-white/60">
        <div className="container-x flex gap-2 overflow-x-auto py-5 [scrollbar-width:none]">
          {categories.map((c) => (
            <Link key={c.slug} href={`/suppliers?category=${c.slug}`} className="flex shrink-0 items-center gap-2 rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:border-forest-300 hover:text-forest-700">
              <CategoryIcon icon={c.icon} className="h-4 w-4 text-forest-600" />
              {L(c.nameAr, c.nameEn)}
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------- How it works */}
      <section id="how" className="section scroll-mt-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">{t.brand}</p>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">{t.how.title}</h2>
            <p className="mt-3 text-ink-500">{t.how.sub}</p>
          </div>
          <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
            <div className="absolute inset-x-[16%] top-8 hidden h-px bg-gradient-to-l from-forest-200 via-olive-300 to-forest-200 md:block" aria-hidden="true" />
            {steps.map((s, i) => (
              <li key={i} className="relative text-center">
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-600 text-white shadow-lift">
                  <s.icon className="h-7 w-7" aria-hidden="true" />
                  <span className="absolute -end-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-olive-300 text-sm font-extrabold text-forest-900">{i + 1}</span>
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-7 text-ink-500">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------- Benefits */}
      <section className="section bg-white">
        <div className="container-x">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">{t.benefits.title}</h2>
            <p className="mt-3 text-ink-500">{t.benefits.sub}</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b, i) => (
              <div key={i} className="rounded-2xl border border-sand-200 bg-sand-50 p-6 transition hover:border-forest-200 hover:bg-white">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                  <b.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-500">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- AI demo */}
      <section className="section">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest-800 px-6 py-12 sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#7bb395_1px,transparent_1px)] [background-size:22px_22px]" />
            <div className="pointer-events-none absolute -bottom-24 -end-24 h-72 w-72 rounded-full bg-olive-400/30 blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-olive-200">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                {t.nav.assistant}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">{t.aiDemo.title}</h2>
              <p className="mt-3 leading-7 text-forest-100">{t.aiDemo.sub}</p>
              <div className="mt-8">
                <AskBox />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Featured */}
      <section className="section pt-0">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">{t.featured.title}</h2>
              <p className="mt-2 text-ink-500">{t.featured.sub}</p>
            </div>
            <Link href="/suppliers" className="btn-secondary">
              {t.featured.all}
              <Arrow className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((s) => (
              <SupplierCard key={s.id} s={s} lang={lang} t={t} fav={favs.suppliers.has(s.id)} />
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Impact */}
      <section className="section bg-white">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">{t.impact.title}</h2>
            <p className="mt-5 text-lg leading-8 text-ink-600">{t.impact.body}</p>
            <p className="mt-6 inline-flex items-start gap-2 rounded-xl bg-sand-100 p-3 text-sm text-ink-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
              {t.impact.note}
            </p>
          </div>
          <div className="grid gap-4">
            {pillars.map((p, i) => (
              <div key={i} className="flex items-start gap-4 rounded-2xl border border-sand-200 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-olive-50 text-olive-600">
                  <p.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-500">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="section">
        <div className="container-x text-center">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold sm:text-4xl">{t.tagline}</h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/demo" className="btn-primary btn-lg">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              {t.tryPlatform}
            </Link>
            <Link href="/suppliers" className="btn-secondary btn-lg">
              {t.hero.cta1}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
