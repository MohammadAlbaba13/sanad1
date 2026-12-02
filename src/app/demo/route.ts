import { NextResponse } from "next/server";
import { dictionaries } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

/** "جرّب المنصة" — jumps straight into the main demo scenario. */
export async function GET(req: Request) {
  const lang = await getLang();
  const q = lang === "ar" ? dictionaries.ar.assistant.ex1 : "I need a food packaging supplier in Hebron; my usual source is unavailable.";
  return NextResponse.redirect(new URL(`/assistant?q=${encodeURIComponent(q)}&demo=1`, req.url));
}
