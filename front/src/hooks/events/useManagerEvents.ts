// src/hooks/events/useManagerEvents.ts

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

interface UseManagerEventsReturn {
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
  handleCreateWaitingRoom: (eventId: number) => void
}

export const useManagerEvents = (): UseManagerEventsReturn => {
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
      return '매니저 권한이 필요합니다.'
    } else if (err?.response?.status === 404) {
      return '관리하는 이벤트를 찾을 수 없습니다.'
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

      // 매니저도 동일한 myevents API 사용
      const response = await eventAPI.getMyEvents()
      setEvents(response.result.content || [])
    } catch (err) {
      console.error('매니저 이벤트 로드 실패:', err)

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

  // 영상통화 관리 핸들러
  const handleJoinVideoCall = useCallback((eventId: number) => {
    // TODO: 실제 영상통화 관리 페이지로 이동
    console.log('영상통화 관리:', eventId)
    // 예: navigate(`/manager/events/${eventId}/video-call`)
  }, [])

  // 대기실 생성 핸들러
  const handleCreateWaitingRoom = useCallback(async (eventId: number) => {
    try {
      console.log('=== 대기실 생성 디버깅 ===')
      console.log('전달받은 eventId:', eventId)
      console.log('eventId 타입:', typeof eventId)
      console.log('API 호출 URL:', `/events/${eventId}/waiting-rooms`)

      const response = await eventAPI.createWaitingRoom(eventId)

      if (response.isSuccess) {
        console.log('대기실 생성 성공:', response.result)

        // 성공 알림 (실제 구현에서는 toast나 modal 사용)
        alert(
          `대기실이 성공적으로 생성되었습니다!\n대기실 ID: ${response.result.waitingRoomInfo.waitingRoomId}`,
        )

        // TODO: 실제로는 대기실 관리 페이지로 이동
        // navigate(`/manager/events/${eventId}/waiting-room/${response.result.waitingRoomInfo.waitingRoomId}`)
      }
    } catch (err: any) {
      console.error('=== 대기실 생성 에러 ===')
      console.error('eventId:', eventId)
      console.error('전체 에러:', err)
      console.error('요청 URL:', err?.config?.url)
      console.error('요청 메서드:', err?.config?.method)

      if (err?.response?.status === 404) {
        // API 엔드포인트가 존재하지 않는 경우
        alert(`API 경로를 확인해주세요.\n요청 URL: ${err?.config?.url}`)
        console.log(
          'API 경로 확인 필요: POST /api/v1/events/{eventId}/waiting-rooms',
        )
      } else if (err?.response?.status === 409) {
        // 이미 생성된 대기실이 있는 경우
        alert('이미 만들어진 대기실이 있습니다.')
      } else if (err?.response?.status === 401) {
        alert('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        alert('매니저 권한이 필요합니다.')
      } else {
        alert('대기실 생성에 실패했습니다. 다시 시도해주세요.')
      }
    }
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
    handleCreateWaitingRoom,
  }
}
