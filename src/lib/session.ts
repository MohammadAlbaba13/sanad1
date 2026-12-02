import "server-only";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

/**
 * Guest sessions for the demo journey.
 * A random 32-byte token is stored in an httpOnly cookie; only its SHA-256
 * hash is stored in the database. Full accounts (phase 2) reuse this table.
 */
export const SESSION_COOKIE = "sanad_session";
const TTL_DAYS = 30;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 128) return null;
  const session = await db.session.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

/** Returns the current user, creating a guest user + session if needed. Only call from route handlers / server actions. */
export async function getOrCreateGuest() {
  const existing = await getCurrentUser();
  if (existing) return existing;
  const token = randomBytes(32).toString("base64url");
  const user = await db.user.create({ data: { name: "ضيف تجريبي", role: "BUYER", isGuest: true } });
  await db.session.create({
    data: { tokenHash: hash(token), userId: user.id, expiresAt: new Date(Date.now() + TTL_DAYS * 86_400_000) },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL_DAYS * 86_400,
  });
  return user;
}
