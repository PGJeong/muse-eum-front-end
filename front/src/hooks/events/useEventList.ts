// src/hooks/events/useEventList.ts

import { useState, useEffect, useCallback } from 'react'
import type { Event } from '@/types/event'
import type { EventFilterTab } from '@/types/common'
import { useEventFilters } from './useEventFilters'

interface UseEventListProps {
  apiCall: () => Promise<{ result: { content: Event[] } }>
}

interface UseEventListReturn {
  events: Event[]
  filteredEvents: Event[]
  loading: boolean
  error: string | null
  activeTab: EventFilterTab
  searchQuery: string
  setActiveTab: (tab: EventFilterTab) => void
  handleSearch: (query: string) => void
  handleRetry: () => void
  getStatusText: (status: string) => string
}

export const useEventList = ({
  apiCall,
}: UseEventListProps): UseEventListReturn => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 필터링 훅 사용
  const { filteredEvents, activeTab, searchQuery, setActiveTab, handleSearch } =
    useEventFilters({ events })

  // 이벤트 데이터 로드
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiCall()
      setEvents(response.result.content || [])
    } catch (err) {
      console.error('이벤트 로드 실패:', err)
      setError('이벤트를 불러오는데 실패했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }, [apiCall])

  // 컴포넌트 마운트 시 이벤트 로드
  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  // 재시도 핸들러
  const handleRetry = useCallback(() => {
    loadEvents()
  }, [loadEvents])

  // 상태 텍스트 변환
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

  return {
    events,
    filteredEvents,
    loading,
    error,
    activeTab,
    searchQuery,
    setActiveTab,
    handleSearch,
    handleRetry,
    getStatusText,
  }
}
