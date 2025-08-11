// src/hooks/events/useEventList.ts

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Event } from '@/types/event'
import type { EventFilterTab, SortOption } from '@/types/common'
import { useEventFilters } from './useEventFilters'

interface UseEventListProps {
  apiCall: () => Promise<{ result: { content: Event[] } }>
  requireAuth?: boolean // 인증이 필요한 API인지 여부
}

interface UseEventListReturn {
  events: Event[]
  filteredEvents: Event[]
  loading: boolean
  error: string | null
  activeTab: EventFilterTab
  searchQuery: string
  sortBy: SortOption
  setActiveTab: (tab: EventFilterTab) => void
  handleSearch: (query: string) => void
  handleSortChange: (sort: SortOption) => void
  handleRetry: () => void
  getStatusText: (status: string) => string
}

// API 에러 타입 정의
interface ApiError {
  response?: {
    status: number
    data?: unknown
  }
  message?: string
}

export const useEventList = ({
  apiCall,
  requireAuth = false,
}: UseEventListProps): UseEventListReturn => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  // 필터링 훅 사용
  const { filteredEvents, activeTab, searchQuery, sortBy, setActiveTab, handleSearch, handleSortChange } =
    useEventFilters({ events })

  // 에러 메시지 생성
  const getErrorMessage = (err: ApiError): string => {
    if (err?.response?.status === 401) {
      return '로그인이 필요합니다. 로그인 페이지로 이동합니다.'
    } else if (err?.response?.status === 403) {
      return '접근 권한이 없습니다.'
    } else if (err?.response?.status === 404) {
      return '요청한 데이터를 찾을 수 없습니다.'
    } else if (err?.response?.status && err.response.status >= 500) {
      return '서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'
    } else {
      return '이벤트를 불러오는데 실패했습니다. 다시 시도해주세요.'
    }
  }

  // 이벤트 데이터 로드
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiCall()
      setEvents(response.result.content || [])
    } catch (err) {
      console.error('이벤트 로드 실패:', err)

      const apiError = err as ApiError
      const errorMessage = getErrorMessage(apiError)
      setError(errorMessage)

      // 401 에러이고 인증이 필요한 API인 경우 로그인 페이지로 리다이렉트
      if (apiError?.response?.status === 401 && requireAuth) {
        setTimeout(() => {
          navigate('/login')
        }, 2000) // 2초 후 리다이렉트
      }
    } finally {
      setLoading(false)
    }
  }, [apiCall, requireAuth, navigate])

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
      case 'ONGOING':
        return 'ONGOING'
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
    sortBy,
    setActiveTab,
    handleSearch,
    handleSortChange,
    handleRetry,
    getStatusText,
  }
}
