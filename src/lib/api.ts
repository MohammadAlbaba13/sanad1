import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Consistent JSON envelope: { ok: true, data } | { ok: false, error: { code, message } } */
export const ok = <T,>(data: T, status = 200) => NextResponse.json({ ok: true, data }, { status });
export const fail = (code: string, message: string, status = 400) =>
  NextResponse.json({ ok: false, error: { code, message } }, { status });

export function handleError(e: unknown) {
  if (e instanceof ZodError) return fail("VALIDATION", e.issues.map((i) => i.message).join("; "), 422);
  console.error("[api]", e instanceof Error ? e.message : "unknown error");
  return fail("SERVER", "Internal error", 500);
}
