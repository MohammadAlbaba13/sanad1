import Link from "next/link";
import { Compass } from "lucide-react";
import { getDict } from "@/lib/lang";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <Compass className="h-14 w-14 text-ink-300" />
      <h1 className="mt-5 text-3xl font-extrabold">{t.common.notFound}</h1>
      <p className="mt-2 text-ink-500">{t.common.notFoundBody}</p>
      <Link href="/" className="btn-primary mt-8">{t.common.home}</Link>
    </div>
  );
}
