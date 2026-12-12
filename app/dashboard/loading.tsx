import { ListSkeleton, Skeleton } from '@/components/LoadingSkeleton'

export default function DashboardLoading() {
  return (
    <section role="status" aria-label="Loading dashboard" className="dashboard-page">
      <div className="dashboard-head">
        <div className="w-full max-w-lg space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <Skeleton className="h-9 w-56 max-w-full" />
      </div>
      <div className="dashboard-stats">
        {[0, 1, 2].map(stat => (
          <div key={stat} className="space-y-3 border border-stone-200 bg-white p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <ListSkeleton label="Loading active farm stays" />
        <ListSkeleton label="Loading visitor bookings" />
      </div>
    </section>
  )
}
