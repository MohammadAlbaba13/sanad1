import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { StaticPage } from "@/components/StaticPage";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.footer.terms };
}

export default async function Terms() {
  const { lang, t } = await getDict();
  return lang === "ar" ? (
    <StaticPage title={t.footer.terms}>
      <p className="rounded-xl bg-olive-50 p-4 text-sm text-olive-700">مسودة لنسخة العرض التجريبية — تحتاج إلى مراجعة قانونية قبل الإطلاق الفعلي.</p>
      <ul>
        <li>سَنَد منصة مستقلة لربط المشاريع بالموردين، وليست طرفًا في أي صفقة بين المشتري والمورد.</li>
        <li>المعلومات المعروضة يقدّمها الموردون؛ تحقّق من الأسعار والمواصفات والتوفّر مباشرة قبل الشراء.</li>
        <li>اقتراحات المساعد الذكي والبدائل إرشادية ولا تعني أن المنتجات متكافئة.</li>
        <li>البيانات في نسخة العرض الحالية وهمية بالكامل.</li>
      </ul>
    </StaticPage>
  ) : (
    <StaticPage title={t.footer.terms}>
      <p className="rounded-xl bg-olive-50 p-4 text-sm text-olive-700">Draft for the demo version — requires legal review before a real launch.</p>
      <ul>
        <li>SANAD is an independent platform connecting businesses with suppliers and is not a party to any transaction.</li>
        <li>Listed information is provided by suppliers; verify prices, specifications and availability directly before buying.</li>
        <li>Assistant suggestions and alternatives are guidance and do not mean products are equivalent.</li>
        <li>Data in the current demo is entirely fictional.</li>
      </ul>
    </StaticPage>
  );
}
