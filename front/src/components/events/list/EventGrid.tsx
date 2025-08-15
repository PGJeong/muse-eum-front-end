// src/components/events/list/EventGrid.tsx

import React from 'react'
import EventCard from '../EventCard'
import LoadingSkeleton from '@/components/common/LoadingSkeleton'
import type { Event } from '@/types/event'

interface EventGridProps {
  events: Event[]
  loading: boolean
  loadingMore?: boolean
  hasNext?: boolean
  onLoadMore?: () => void
  getStatusText?: (status: string) => string
  gridCols?: string
}

const defaultGetStatusText = (status: string) => {
  switch (status) {
    case 'WAITING':
      return '예정'
    case 'ONGOING':
      return '진행 중'
    case 'ENDED':
      return '완료'
    default:
      return status
  }
}

const EventGrid: React.FC<EventGridProps> = ({
  events,
  loading,
  loadingMore = false,
  hasNext = false,
  onLoadMore,
  getStatusText = defaultGetStatusText,
  gridCols = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
}) => {
  if (loading) {
    return <LoadingSkeleton gridCols={gridCols} />
  }

  return (
    <>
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

      {/* 더 보기 버튼 */}
      {hasNext && onLoadMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loadingMore ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>로딩 중...</span>
              </>
            ) : (
              <span>더 보기</span>
            )}
          </button>
        </div>
      )}
    </>
  )
}

export default EventGrid
