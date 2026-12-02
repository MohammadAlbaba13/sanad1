import type { Metadata, Viewport } from "next";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "./globals.css";
import { FlaskConical } from "lucide-react";
import { getDict } from "@/lib/lang";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompareTray } from "@/components/CompareTray";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getDict();
  return {
    title: { default: lang === "ar" ? "سَنَد | SANAD — منصة ذكية للمشاريع الفلسطينية" : "SANAD | سَنَد — Intelligent local connections", template: `%s | ${t.brand}` },
    description: t.hero.body,
    icons: { icon: "/icon.svg" },
  };
}

export const viewport: Viewport = { themeColor: "#1f5f45", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getDict();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body className="min-h-screen overflow-x-hidden">
        <Providers lang={lang}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
            {lang === "ar" ? "تخطَّ إلى المحتوى" : "Skip to content"}
          </a>
          <div className="bg-olive-50 text-olive-700">
            <p className="container-x flex items-center justify-center gap-2 py-2 text-center text-xs font-semibold">
              <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t.demoBanner}
            </p>
          </div>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CompareTray />
        </Providers>
      </body>
    </html>
  );
}
