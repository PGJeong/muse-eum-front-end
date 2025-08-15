// src/pages/events/ManagerEventsPage.tsx

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useManagerEvents } from '@/hooks/events/useManagerEvents'
import EventDetailCard from '@/components/events/EventDetailCard'
import EventListHeader from '@/components/events/list/EventListHeader'
import EventListControls from '@/components/events/list/EventListControls'
import ErrorState from '@/components/common/ErrorState'
import EmptyState from '@/components/common/EmptyState'
import type { EmptyStateConfig } from '@/types/common'

const ManagerEventsPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()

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
    handleCreateVideoSession,
    handleCreateWaitingRoom,
    handleStartFanEntry,
    handleEndWaitingRoom,
    handleEndVideoSession,
  } = useManagerEvents()

  // 권한이 없는 경우
  if (!isAuthenticated || user?.role !== 'MANAGER') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-nav">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            접근 권한 없음
          </h2>
          <p className="text-gray-600">매니저 권한이 필요합니다.</p>
        </div>
      </div>
    )
  }

  const emptyStateConfig: EmptyStateConfig = {
    type: 'no-events',
    title: '관리하는 이벤트가 없습니다',
    description: '새로운 이벤트를 생성해보세요!',
    actionButton: {
      text: '이벤트 생성하기',
      action: () => navigate('/events/create'),
    },
  }

  const handleClearSearch = () => {
    handleSearch('')
  }

  // 로딩 스켈레톤 (세로 레이아웃용)
  const LoadingSkeletonVertical = () => (
    <div className="space-y-4">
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
  const LoadMoreButton = () => (
    <div className="flex justify-center mt-8">
      <button
        onClick={handleLoadMore}
        disabled={loadingMore || !hasNext}
        className={`px-8 py-3 rounded-lg font-medium transition-all ${
          loadingMore || !hasNext
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700'
        }`}
      >
        {loadingMore ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>로딩 중...</span>
          </div>
        ) : hasNext ? (
          '더보기'
        ) : (
          '마지막 페이지입니다'
        )}
      </button>
    </div>
  )

  return (
    <>
      <div style={{ height: '11vh' }} />
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <EventListHeader
          title="나의 이벤트"
          showCreateButton={true}
          createButtonText="생성"
          createButtonPath="/events/create"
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
                <div className="space-y-4">
                  {filteredEvents.filter(Boolean).map((event) => (
                    <EventDetailCard
                      key={event.id}
                      event={event}
                      onJoinVideoCall={handleCreateVideoSession}
                      onSecondAction={handleCreateWaitingRoom}
                      onStartFanEntry={handleStartFanEntry}
                      onEndWaitingRoom={handleEndWaitingRoom}
                      onEndVideoSession={handleEndVideoSession}
                      secondActionText="대기실 생성하기"
                      isManager={true}
                    />
                  ))}
                </div>

                {/* 더보기 버튼 - 필터링된 결과가 전체 데이터와 같을 때만 표시 */}
                {filteredEvents.length === events.length && <LoadMoreButton />}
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
    </>
  )
}

export default ManagerEventsPage
