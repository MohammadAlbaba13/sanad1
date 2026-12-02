import Link from "next/link";
import type { Metadata } from "next";
import { LockKeyhole, Sparkles } from "lucide-react";
import { getDict } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.login.title };
}

export default async function Login() {
  const { t } = await getDict();
  return (
    <div className="container-x py-16">
      <div className="card mx-auto max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700"><LockKeyhole className="h-7 w-7" /></span>
        <h1 className="mt-5 text-2xl font-extrabold">{t.login.title}</h1>
        <p className="mt-3 leading-7 text-ink-600">{t.login.body}</p>
        <p className="mt-3 rounded-xl bg-sand-100 p-3 text-sm leading-6 text-ink-600">{t.login.demo}</p>
        <Link href="/demo" className="btn-primary mt-6 w-full"><Sparkles className="h-4 w-4" />{t.tryPlatform}</Link>
      </div>
    </div>
  );
}
