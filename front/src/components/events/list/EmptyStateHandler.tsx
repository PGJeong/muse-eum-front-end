// src/components/events/list/EmptyStateHandler.tsx

import React from 'react'
import EmptyState from '@/components/common/EmptyState'
import type { Event } from '@/types/event'
import type { EmptyStateConfig } from '@/types/common'

interface EmptyStateHandlerProps {
  events: Event[]
  filteredEvents: Event[]
  loading: boolean
  searchQuery: string
  onClearSearch: () => void
  emptyStateConfig: EmptyStateConfig
}

const EmptyStateHandler: React.FC<EmptyStateHandlerProps> = ({
  events,
  filteredEvents,
  loading,
  searchQuery,
  onClearSearch,
  emptyStateConfig,
}) => {
  // 로딩 중이면 아무것도 렌더링하지 않음
  if (loading) {
    return null
  }

  // 이벤트가 전혀 없는 경우
  if (events.length === 0) {
    return <EmptyState config={emptyStateConfig} />
  }

  // 필터링된 결과가 없는 경우
  if (filteredEvents.length === 0) {
    const config: EmptyStateConfig = searchQuery
      ? {
          type: 'no-search-results',
          title: '검색 결과가 없습니다',
          description: `"${searchQuery}"에 대한 검색 결과를 찾을 수 없습니다.`,
        }
      : {
          type: 'no-filtered-results',
          title: '해당 상태의 이벤트가 없습니다',
          description: '다른 필터를 선택해보세요.',
        }

    return (
      <EmptyState
        config={config}
        onClearSearch={onClearSearch}
        searchQuery={searchQuery}
      />
    )
  }

  // 결과가 있으면 아무것도 렌더링하지 않음
  return null
}

export default EmptyStateHandler
