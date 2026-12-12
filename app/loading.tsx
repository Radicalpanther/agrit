import { FarmCardsSkeleton, Skeleton } from '@/components/LoadingSkeleton'

export default function HomeLoading() {
  return (
    <div role="status" aria-label="Loading farm stays">
      <div className="bg-stone-100">
        <div className="hero-content space-y-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-16 w-3/4 max-w-xl" />
          <Skeleton className="h-16 w-1/2 max-w-md" />
          <Skeleton className="h-5 w-2/3 max-w-md" />
        </div>
      </div>
      <section className="section space-y-6">
        <Skeleton className="h-9 w-2/3 max-w-sm" />
        <FarmCardsSkeleton />
      </section>
    </div>
  )
}
