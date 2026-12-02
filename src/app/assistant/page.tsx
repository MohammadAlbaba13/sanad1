import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { getFavoriteSets } from "@/lib/favorites";
import { AssistantChat } from "@/components/AssistantChat";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.assistant.title };
}

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const favs = await getFavoriteSets();
  return <AssistantChat initialQuery={typeof q === "string" ? q.slice(0, 500) : ""} favProducts={[...favs.products]} />;
}
