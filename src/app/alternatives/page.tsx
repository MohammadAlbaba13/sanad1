import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getDict } from "@/lib/lang";
import { AlternativesTool } from "@/components/AlternativesTool";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.alt.title };
}

export default async function AlternativesPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams;
  const localities = await db.locality.findMany({ orderBy: { nameAr: "asc" }, select: { slug: true, nameAr: true, nameEn: true } });
  return <AlternativesTool localities={localities} initialProduct={typeof product === "string" ? product.slice(0, 120) : ""} />;
}
