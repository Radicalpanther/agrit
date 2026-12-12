import { FarmCardsSkeleton, Skeleton } from '@/components/LoadingSkeleton'

export default function ExploreLoading() {
  return (
    <div role="status" aria-label="Loading available farm stays">
      <div className="page-intro">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="filter-row overflow-hidden">
        {[0, 1, 2, 3, 4, 5, 6].map(filter => <Skeleton key={filter} className="h-9 w-24 shrink-0" />)}
      </div>
      <section className="section explore-section"><FarmCardsSkeleton count={6} /></section>
    </div>
  )
}
