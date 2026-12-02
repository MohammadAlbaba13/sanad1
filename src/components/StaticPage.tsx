export function StaticPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="container-x py-12">
      <article className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <div className="mt-8 space-y-5 leading-8 text-ink-700 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-extrabold [&_li]:ms-5 [&_li]:list-disc">{children}</div>
      </article>
    </div>
  );
}
