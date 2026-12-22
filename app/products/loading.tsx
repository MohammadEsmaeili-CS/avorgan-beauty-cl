export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 h-8 w-40 animate-pulse rounded bg-[#1A1715]" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-7">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-[#D4AF7A]/10">
            <div className="aspect-[4/5] animate-pulse bg-[#1A1715]" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-[#1A1715]" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-[#1A1715]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
