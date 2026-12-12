import { Skeleton } from '@/components/LoadingSkeleton'

export default function BookingLoading() {
  return (
    <section role="status" aria-label="Loading booking form" className="booking-page">
      <Skeleton className="mb-6 h-5 w-32" />
      <div className="booking-layout">
        <div className="min-w-0 space-y-4">
          <Skeleton className="booking-photo" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="booking-form space-y-5">
          <Skeleton className="h-8 w-2/3" />
          {[0, 1, 2].map(field => (
            <div key={field} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </section>
  )
}
