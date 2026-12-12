import { Skeleton } from '@/components/LoadingSkeleton'

export default function FarmDetailLoading() {
  return (
    <section role="status" aria-label="Loading farm details" className="booking-page">
      <Skeleton className="mb-6 h-4 w-32" />
      <div className="booking-layout">
        <div className="min-w-0 space-y-4">
          <Skeleton className="booking-photo" />
          <div className="flex gap-2">
            {[0, 1, 2].map(photo => <Skeleton key={photo} className="h-16 w-20" />)}
          </div>
          <div className="flex items-center gap-3"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-6 w-16" /></div>
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <div className="booking-form space-y-5">
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </section>
  )
}
