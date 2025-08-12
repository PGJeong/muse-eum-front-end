// src/components/events/list/EventGrid.tsx

import React from 'react'
import EventCard from '../EventCard'
import LoadingSkeleton from '@/components/common/LoadingSkeleton'
import type { Event } from '@/types/event'

interface EventGridProps {
  events: Event[]
  loading: boolean
  getStatusText?: (status: string) => string
  gridCols?: string
}

const defaultGetStatusText = (status: string) => {
  switch (status) {
    case 'WAITING':
      return '예정'
    case 'ONGOING':
      return 'ONGOING'
    case 'ENDED':
      return '완료'
    default:
      return status
  }
}

const EventGrid: React.FC<EventGridProps> = ({
  events,
  loading,
  getStatusText = defaultGetStatusText,
  gridCols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
}) => {
  if (loading) {
    return <LoadingSkeleton gridCols={gridCols} />
  }

  return (
    <div className={`grid ${gridCols} gap-6`}>
      {events.map((event) => (
        <EventCard
          key={event.id}
          id={event.id.toString()}
          title={event.name}
          date={event.startAt}
          imageUrl={event.imageUrl || ''}
          status={getStatusText(event.status)}
        />
      ))}
    </div>
  )
}

export default EventGrid
