// src/hooks/events/useMyEvents.ts

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventAPI } from '@/api/event'
import { useEventFilters } from './useEventFilters'
import type { Event } from '@/types/event'
import type { EventFilterTab } from '@/types/common'

// API 에러 타입 정의
interface ApiError {
  response?: {
    status: number
    data?: unknown
  }
  message?: string
}

interface UseMyEventsReturn {
  events: Event[]
  filteredEvents: Event[]
  loading: boolean
  error: string | null
  activeTab: EventFilterTab
  searchQuery: string
  setActiveTab: (tab: EventFilterTab) => void
  handleSearch: (query: string) => void
  handleRetry: () => void
  handleJoinVideoCall: (eventId: number) => void
  handleWriteScript: (eventId: number) => void
}

export const useMyEvents = (): UseMyEventsReturn => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  // 필터링 훅 사용
  const { filteredEvents, activeTab, searchQuery, setActiveTab, handleSearch } =
    useEventFilters({ events })

  // 에러 메시지 생성
  const getErrorMessage = (err: ApiError): string => {
    if (err?.response?.status === 401) {
      return '로그인이 필요합니다. 로그인 페이지로 이동합니다.'
    } else if (err?.response?.status === 403) {
      return '접근 권한이 없습니다.'
    } else if (err?.response?.status === 404) {
      return '참여한 이벤트를 찾을 수 없습니다.'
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

      const response = await eventAPI.getMyEvents()
      setEvents(response.result.content || [])
    } catch (err) {
      console.error('내 이벤트 로드 실패:', err)

      const apiError = err as ApiError
      const errorMessage = getErrorMessage(apiError)
      setError(errorMessage)

      // 401 에러인 경우 로그인 페이지로 리다이렉트
      if (apiError?.response?.status === 401) {
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      }
    } finally {
      setLoading(false)
    }
  }, [navigate])

  // 컴포넌트 마운트 시 이벤트 로드
  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  // 재시도 핸들러
  const handleRetry = useCallback(() => {
    loadEvents()
  }, [loadEvents])

  // 영상통화 입장 핸들러
  const handleJoinVideoCall = useCallback((eventId: number) => {
    // TODO: 실제 영상통화 입장 로직 구현
    console.log('영상통화 입장:', eventId)
    // 예: navigate(`/events/${eventId}/video-call`)
  }, [])

  // 대본 작성 핸들러
  const handleWriteScript = useCallback((eventId: number) => {
    // TODO: 실제 대본 작성 페이지로 이동
    console.log('대본 작성:', eventId)
    // 예: navigate(`/events/${eventId}/script`)
  }, [])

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
    handleJoinVideoCall,
    handleWriteScript,
  }
}
