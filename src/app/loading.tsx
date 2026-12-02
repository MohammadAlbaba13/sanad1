export default function Loading() {
  return (
    <div className="container-x py-10" aria-busy="true">
      <div className="skeleton h-10 w-64" />
      <div className="skeleton mt-3 h-4 w-96 max-w-full" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-64" />)}
      </div>
    </div>
  );
}
