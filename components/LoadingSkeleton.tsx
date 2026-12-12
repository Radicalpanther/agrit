export function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`rounded bg-stone-200 animate-pulse motion-reduce:animate-none ${className}`} />
}

export function FarmCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="farm-grid">
      {Array.from({ length: count }, (_, index) => (
        <div className="farm-card" key={index}>
          <Skeleton className="farm-image" />
          <div className="farm-body space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <div className="farm-price">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4 rounded border border-stone-200 bg-white p-5">
      <Skeleton className="h-6 w-2/3" />
      {[0, 1, 2].map(row => (
        <div key={row} className="flex items-center gap-3 border-t border-stone-100 pt-4">
          <Skeleton className="size-12 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
