export function PageSkeleton({ label = "Loading" }: { label?: string }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label={label}>
      <div className="h-8 w-56 animate-pulse rounded bg-white/10" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-white/5" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={index} className="rounded-xl bg-[#181818] p-4">
            <div className="mb-3 aspect-square w-full animate-pulse rounded-lg bg-white/10" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
          </div>
        ))}
      </div>
      <p className="text-sm text-[#888]">{label}...</p>
    </div>
  );
}
