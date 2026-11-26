export function PageSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-7 w-48 rounded bg-slate-200" />
      <div className="mt-2 h-4 w-72 rounded bg-slate-100" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-white shadow-sm ring-1 ring-slate-200" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-xl bg-white shadow-sm ring-1 ring-slate-200" />
    </div>
  );
}
