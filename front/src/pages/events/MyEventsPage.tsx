// src/pages/events/MyEventsPage.tsx

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useMyEvents } from '@/hooks/events/useMyEvents'
import EventDetailCard from '@/components/events/EventDetailCard'
import EventListHeader from '@/components/events/list/EventListHeader'
import EventListControls from '@/components/events/list/EventListControls'
import ErrorState from '@/components/common/ErrorState'
import EmptyState from '@/components/common/EmptyState'
import type { EmptyStateConfig } from '@/types/common'

const MyEventsPage: React.FC = () => {
  const navigate = useNavigate()
  const {
    events,
    filteredEvents,
    loading,
    loadingMore,
    error,
    activeTab,
    searchQuery,
    sortBy,
    hasNext,
    setActiveTab,
    handleSearch,
    handleSortChange,
    handleRetry,
    handleLoadMore,
    handleJoinVideoCall,
    handleWriteScript,
  } = useMyEvents()

  const emptyStateConfig: EmptyStateConfig = {
    type: 'no-events',
    title: '참여한 이벤트가 없습니다',
    description: '관심있는 이벤트에 참여해보세요!',
    actionButton: {
      text: '이벤트 둘러보기',
      action: () => navigate('/events'),
    },
  }

  const handleClearSearch = () => {
    handleSearch('')
  }

  // 로딩 스켈레톤 (세로 레이아웃용)
  const LoadingSkeletonVertical = () => (
    <div className="space-y-4">
      <div className="text-center py-4">
        <div className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-600 rounded-lg">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
          전체 이벤트 목록을 불러오는 중입니다...
        </div>
      </div>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md border border-gray-200 p-6 animate-pulse"
        >
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-48 h-48 bg-gray-300 rounded-lg"></div>
            <div className="flex-1">
              <div className="h-6 bg-gray-300 rounded mb-3 w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded mb-2 w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded mb-6 w-1/3"></div>
              <div className="space-y-3">
                <div className="h-12 bg-gray-300 rounded"></div>
                <div className="h-12 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )

  // 더보기 버튼 컴포넌트

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fffafb] to-[#fff0f3] pt-nav">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <EventListHeader
          title="나의 참여 이벤트"
          showCreateButton={false}
        />

        {/* 에러 상태 */}
        {error && !loading && (
          <ErrorState error={error} onRetry={handleRetry} />
        )}

        {/* 정상 상태 */}
        {!error && (
          <>
            {/* 필터 탭, 정렬 드롭다운, 검색 */}
            <EventListControls
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onSearch={handleSearch}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              disabled={loading}
            />

            {/* 초기 로딩 상태 */}
            {loading && <LoadingSkeletonVertical />}

            {/* 이벤트 목록 */}
            {!loading && filteredEvents.length > 0 && (
              <>
                <div className="space-y-6">
                  {filteredEvents.map((event) => (
                    <div key={event.id} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
                      <EventDetailCard
                        event={event}
                        onJoinVideoCall={handleJoinVideoCall}
                        onWriteScript={handleWriteScript}
                      />
                    </div>
                  ))}
                </div>

                {/* 더보기 버튼 - 항상 표시하되 상태에 따라 비활성화 */}
                <div className="text-center mt-8">
                  <button
                    onClick={hasNext ? handleLoadMore : undefined}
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
              </>
            )}

            {/* 검색 결과가 없을 때 */}
            {!loading && filteredEvents.length === 0 && events.length > 0 && (
              <div className="text-center py-12">
                <div className="mb-4">
                  <svg
                    className="w-16 h-16 mx-auto text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 text-lg">
                  {searchQuery
                    ? '검색 결과가 없습니다.'
                    : '해당 상태의 이벤트가 없습니다.'}
                </p>
                {searchQuery && (
                  <button
                    onClick={handleClearSearch}
                    className="mt-4 text-blue-500 hover:text-blue-600 underline"
                  >
                    검색어 초기화
                  </button>
                )}
              </div>
            )}

            {/* 이벤트가 전혀 없을 때 */}
            {!loading && events.length === 0 && (
              <EmptyState config={emptyStateConfig} />
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default MyEventsPage
