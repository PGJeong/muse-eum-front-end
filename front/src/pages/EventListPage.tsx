import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import SearchBar from '../components/common/SearchBar'
import EventCard from '../components/events/EventCard'
import { eventAPI } from '../api/event'
import type { Event } from '../types/event'

const EventListPage = () => {
  const [events, setEvents] = useState<Event[]>([])
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])
  const [activeTab, setActiveTab] = useState<
    'ALL' | 'ONAIR' | 'UPCOMING' | 'COMPLETED'
  >('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 이벤트 데이터 로드
  const loadEvents = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await eventAPI.getEvents()

      // 실제 서버 응답: response.result.content가 Event[] 배열
      setEvents(response.result.content || [])
    } catch (err) {
      console.error('이벤트 로드 실패:', err)
      setError('이벤트를 불러오는데 실패했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  // 컴포넌트 마운트 시 이벤트 로드
  useEffect(() => {
    loadEvents()
  }, [])

  // 필터링 로직
  const filterEvents = useCallback(() => {
    let filtered = events

    // 상태별 필터링 (실제 서버 상태값에 맞게 수정)
    if (activeTab === 'ONAIR') {
      filtered = filtered.filter((event) => event.status === 'ONAIR')
    } else if (activeTab === 'UPCOMING') {
      filtered = filtered.filter((event) => event.status === 'WAITING')
    } else if (activeTab === 'COMPLETED') {
      filtered = filtered.filter((event) => event.status === 'ENDED')
    }
    // ALL인 경우 필터링하지 않음 (전체 표시)

    // 검색어 필터링 (name 필드로 수정)
    if (searchQuery.trim()) {
      filtered = filtered.filter((event) =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredEvents(filtered)
  }, [events, activeTab, searchQuery])

  // 필터링 실행
  useEffect(() => {
    filterEvents()
  }, [filterEvents])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleRetry = () => {
    loadEvents()
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'WAITING':
        return '예정'
      case 'ONAIR':
        return 'ONAIR'
      case 'ENDED':
        return '완료'
      default:
        return status
    }
  }

  // 로딩 스켈레톤 컴포넌트
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          <div className="w-full h-48 bg-gray-300"></div>
          <div className="p-4">
            <div className="h-4 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-3/4"></div>
          </div>
        </div>
      ))}
    </div>
  )

  // 에러 상태 컴포넌트
  const ErrorState = () => (
    <div className="text-center py-12">
      <div className="mb-4">
        <svg
          className="w-16 h-16 mx-auto text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        오류가 발생했습니다
      </h3>
      <p className="text-gray-600 mb-4">{error}</p>
      <button
        onClick={handleRetry}
        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
      >
        다시 시도
      </button>
    </div>
  )

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 헤더 섹션 */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">모든 이벤트</h1>
        <Link
          to="/events/create"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center text-sm"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          생성
        </Link>
      </div>

      {/* 에러 상태 */}
      {error && !loading && <ErrorState />}

      {/* 정상 상태 */}
      {!error && (
        <>
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8 gap-4">
            {/* 탭 네비게이션 */}
            <div className="flex justify-center lg:justify-start">
              <div className="flex space-x-4">
                <button
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'ALL'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setActiveTab('ALL')}
                  disabled={loading}
                >
                  전체
                </button>
                <button
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'ONAIR'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setActiveTab('ONAIR')}
                  disabled={loading}
                >
                  ONAIR
                </button>
                <button
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'UPCOMING'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setActiveTab('UPCOMING')}
                  disabled={loading}
                >
                  예정
                </button>
                <button
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'COMPLETED'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  onClick={() => setActiveTab('COMPLETED')}
                  disabled={loading}
                >
                  완료
                </button>
              </div>
            </div>

            {/* 검색바 */}
            <div className="flex justify-center lg:justify-end w-full lg:w-auto">
              <div className="w-full max-w-md lg:max-w-lg xl:max-w-xl">
                <SearchBar onSearch={handleSearch} disabled={loading} />
              </div>
            </div>
          </div>

          {/* 로딩 상태 */}
          {loading && <LoadingSkeleton />}

          {/* 이벤트 그리드 */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  id={event.id.toString()}
                  title={event.name}
                  date={event.startAt}
                  imageUrl={event.imageUrl}
                  status={getStatusText(event.status)}
                />
              ))}
            </div>
          )}

          {/* 결과가 없을 때 */}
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
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-blue-500 hover:text-blue-600 underline"
                >
                  검색어 초기화
                </button>
              )}
            </div>
          )}

          {/* 이벤트가 전혀 없을 때 */}
          {!loading && events.length === 0 && (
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
                    d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-4-4h.01"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                등록된 이벤트가 없습니다
              </h3>
              <p className="text-gray-600 mb-4">
                첫 번째 이벤트를 만들어보세요!
              </p>
              <Link
                to="/events/create"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors inline-flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                이벤트 생성하기
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default EventListPage
