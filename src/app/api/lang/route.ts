import { cookies } from "next/headers";
import { z } from "zod";
import { fail, ok } from "@/lib/api";
import { LANG_COOKIE } from "@/lib/i18n";

export async function POST(req: Request) {
  const parsed = z.object({ lang: z.enum(["ar", "en"]) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("VALIDATION", "lang must be ar or en", 422);
  (await cookies()).set(LANG_COOKIE, parsed.data.lang, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  return ok({ lang: parsed.data.lang });
}
