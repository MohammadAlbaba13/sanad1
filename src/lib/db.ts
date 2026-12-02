import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import path from "node:path";

/**
 * SQLite file URLs in DATABASE_URL are written relative to prisma/schema.prisma
 * (that's how the Prisma CLI resolves them). The driver adapter resolves
 * relative to the process cwd, so normalize here to keep both in sync.
 */
function resolveUrl(raw: string | undefined): string {
  const url = raw ?? "file:./dev.db";
  if (url.startsWith("file:./") || url.startsWith("file:../")) {
    const rel = url.slice("file:".length);
    return "file:" + path.join(process.cwd(), "prisma", rel);
  }
  return url;
}

function create() {
  const adapter = new PrismaLibSQL({ url: resolveUrl(process.env.DATABASE_URL) });
  return new PrismaClient({ adapter, log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });
}

const g = globalThis as unknown as { __prisma?: ReturnType<typeof create> };
export const db = g.__prisma ?? create();
if (process.env.NODE_ENV !== "production") g.__prisma = db;
