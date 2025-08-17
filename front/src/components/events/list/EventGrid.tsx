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
      {onLoadMore && (
        <div className="text-center mt-8">
          <button
            onClick={hasNext ? onLoadMore : undefined}
            disabled={loadingMore || !hasNext}
            className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
              loadingMore
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : hasNext
                ? 'bg-[#F56386] text-white hover:bg-[#e54b6b] hover:scale-105 transform'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {loadingMore ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                로딩 중...
              </>
            ) : hasNext ? (
              <>
                더보기
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </>
            ) : (
              <>
                더 이상 표시할 이벤트가 없습니다
              </>
            )}
          </button>
        </div>
      )}
    </>
  )
}

export default EventGrid
