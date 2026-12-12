'use client'

import { Skeleton } from '@/components/LoadingSkeleton'

import dynamic from 'next/dynamic'
import type { TripMapProps } from '@/components/TripMap'

const TripMapDynamic = dynamic(
  () => import('@/components/TripMap').then((m) => m.TripMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[280px] w-full" />,
  },
)

export type TravelCardProps = TripMapProps

export function TravelCard(props: TravelCardProps) {
  return <TripMapDynamic {...props} />
}
