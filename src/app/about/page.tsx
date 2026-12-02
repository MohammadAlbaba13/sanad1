import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { StaticPage } from "@/components/StaticPage";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.nav.about };
}

export default async function About() {
  const { lang, t } = await getDict();
  return lang === "ar" ? (
    <StaticPage title={t.nav.about}>
      <p>سَنَد منصة ذكية مستقلة تساعد المشاريع الفلسطينية الصغيرة والمتوسطة على اكتشاف الموردين المحليين، وإيجاد بدائل للمنتجات عند تعذّر توفّرها، وبناء علاقات تجارية تدعم استمرارية العمل.</p>
      <h2>ما الذي نؤمن به</h2>
      <ul>
        <li>المعلومة الدقيقة أهم من الوعود: لا نعرض توثيقًا أو تقييمات أو أرقام أثر غير موجودة.</li>
        <li>الذكاء الاصطناعي أداة لفهم الطلب وترتيب النتائج، وليس مصدرًا لاختراع الموردين أو الأسعار.</li>
        <li>تنويع مصادر التوريد يقلّل المخاطر على المشاريع الصغيرة.</li>
      </ul>
      <h2>المرحلة الحالية</h2>
      <p>سَنَد الآن نسخة عرض تجريبية. جميع الموردين والمنتجات المعروضة سجلات وهمية لأغراض العرض، وتظهر عليها شارة «بيانات تجريبية».</p>
      <p className="rounded-xl bg-sand-100 p-4 text-sm">{t.footer.independent}</p>
      <Link href="/demo" className="btn-primary">{t.tryPlatform}</Link>
    </StaticPage>
  ) : (
    <StaticPage title={t.nav.about}>
      <p>SANAD is an independent intelligent platform helping Palestinian small and medium businesses discover local suppliers, find product alternatives when items are unavailable, and build trade relationships that support continuity.</p>
      <h2>What we believe</h2>
      <ul>
        <li>Accurate information beats promises: we never show verification, reviews or impact numbers that don&apos;t exist.</li>
        <li>AI is a tool to understand requests and rank results — never a source of invented suppliers or prices.</li>
        <li>Diversifying supply sources reduces risk for small businesses.</li>
      </ul>
      <h2>Current stage</h2>
      <p>SANAD is currently a demo. All suppliers and products shown are fictional records for demonstration, marked with a “Demo data” badge.</p>
      <p className="rounded-xl bg-sand-100 p-4 text-sm">{t.footer.independent}</p>
      <Link href="/demo" className="btn-primary">{t.tryPlatform}</Link>
    </StaticPage>
  );
}
