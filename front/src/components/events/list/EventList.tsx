// src/components/events/list/EventList.tsx

import React from 'react'
import { useEventList } from '@/hooks/events'
import ErrorState from '@/components/common/ErrorState'
import {
  EventListHeader,
  EventListControls,
  EventGrid,
  EmptyStateHandler,
} from './index'
import type { Event } from '@/types/event'
import type { EventListConfig } from '@/types/common'

interface EventListProps {
  apiCall: () => Promise<{ result: { content: Event[] } }>
  config: EventListConfig
  requireAuth?: boolean
}

const EventList: React.FC<EventListProps> = ({ apiCall, config }) => {
  const {
    events,
    filteredEvents,
    loading,
    error,
    activeTab,
    searchQuery,
    sortBy,
    setActiveTab,
    handleSearch,
    handleSortChange,
    handleRetry,
    getStatusText,
  } = useEventList({ apiCall })

  const handleClearSearch = () => {
    handleSearch('')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* 헤더 섹션 */}
      <EventListHeader
        title={config.title || ''}
        showCreateButton={config.showCreateButton}
        createButtonText={config.createButtonText}
        createButtonPath={config.createButtonPath}
      />

      {/* 에러 상태 */}
      {error && !loading && <ErrorState error={error} onRetry={handleRetry} />}

      {/* 정상 상태 */}
      {!error && (
        <>
          {/* 컨트롤 섹션 */}
          <EventListControls
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onSearch={handleSearch}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            disabled={loading}
          />

          {/* 이벤트 그리드 */}
          <EventGrid
            events={filteredEvents}
            loading={loading}
            getStatusText={getStatusText}
          />

          {/* 빈 상태 처리 */}
          {config.emptyStateConfig && (
            <EmptyStateHandler
              events={events}
              filteredEvents={filteredEvents}
              loading={loading}
              searchQuery={searchQuery}
              onClearSearch={handleClearSearch}
              emptyStateConfig={config.emptyStateConfig}
            />
          )}
        </>
      )}
    </div>
  )
}

export default EventList
