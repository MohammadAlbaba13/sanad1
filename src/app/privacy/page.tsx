import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { StaticPage } from "@/components/StaticPage";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.footer.privacy };
}

export default async function Privacy() {
  const { lang, t } = await getDict();
  return lang === "ar" ? (
    <StaticPage title={t.footer.privacy}>
      <p className="rounded-xl bg-olive-50 p-4 text-sm text-olive-700">مسودة لنسخة العرض التجريبية — تحتاج إلى مراجعة قانونية قبل الإطلاق الفعلي.</p>
      <h2>ما نجمعه</h2>
      <ul>
        <li>معرّف جلسة عشوائي في ملف تعريف ارتباط (cookie) لحفظ المفضلة وطلبات عروض الأسعار للضيف.</li>
        <li>بيانات طلبات عروض الأسعار التي تدخلها بنفسك.</li>
        <li>لا نحفظ نص رسائلك للمساعد الذكي؛ نحفظ فقط الحقول المستخلصة (الفئة، المنطقة، الكمية) وعدد النتائج لتحسين الخدمة.</li>
      </ul>
      <h2>الذكاء الاصطناعي</h2>
      <p>عند تفعيل مزوّد ذكاء اصطناعي خارجي، يُرسل نص طلبك إليه من الخادم فقط لاستخلاص المعلومات، ولا تُرسل بيانات حسابك.</p>
      <h2>حقوقك</h2>
      <p>يمكنك حذف ملف تعريف الارتباط في أي وقت لإنهاء الجلسة، أو التواصل معنا لطلب حذف بياناتك.</p>
    </StaticPage>
  ) : (
    <StaticPage title={t.footer.privacy}>
      <p className="rounded-xl bg-olive-50 p-4 text-sm text-olive-700">Draft for the demo version — requires legal review before a real launch.</p>
      <h2>What we collect</h2>
      <ul>
        <li>A random session identifier in a cookie to keep a guest&apos;s favorites and quotation requests.</li>
        <li>Quotation request details you enter yourself.</li>
        <li>We don&apos;t store the text of your assistant messages; only extracted fields (category, area, quantity) and result counts.</li>
      </ul>
      <h2>AI</h2>
      <p>When an external AI provider is enabled, your request text is sent from our server only to extract information; account data is not sent.</p>
      <h2>Your rights</h2>
      <p>You can delete the cookie at any time to end the session, or contact us to request deletion of your data.</p>
    </StaticPage>
  );
}
