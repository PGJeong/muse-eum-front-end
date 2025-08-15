// src/hooks/events/useManagerEvents.ts

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { eventAPI } from '@/api/event'
import { useEventFilters } from './useEventFilters'
import type { Event } from '@/types/event'
import type {
  EventFilterTab,
  SortOption,
  PaginationState,
} from '@/types/common'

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
  loadingMore: boolean
  error: string | null
  activeTab: EventFilterTab
  searchQuery: string
  sortBy: SortOption
  hasNext: boolean
  setActiveTab: (tab: EventFilterTab) => void
  handleSearch: (query: string) => void
  handleSortChange: (sort: SortOption) => void
  handleRetry: () => void
  handleLoadMore: () => void
  handleCreateVideoSession: (eventId: number) => void
  handleCreateWaitingRoom: (eventId: number) => void
  handleStartFanEntry: (eventId: number) => void
  handleEndWaitingRoom: (eventId: number) => void
  handleEndVideoSession: (eventId: number) => void
}

const DEFAULT_PAGE_SIZE = 10

export const useManagerEvents = (): UseManagerEventsReturn => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('latest')

  // 페이지네이션 상태
  const [pagination, setPagination] = useState<PaginationState>({
    nextCursor: null,
    hasNext: false,
    pageSize: DEFAULT_PAGE_SIZE,
    loading: false,
    loadingMore: false,
  })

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

  // 이벤트 데이터 로드 (초기 로드)
  const loadEvents = useCallback(
    async (resetData: boolean = true) => {
      try {
        if (resetData) {
          setLoading(true)
          setEvents([])
        } else {
          setPagination((prev) => ({ ...prev, loadingMore: true }))
        }
        setError(null)

        const params = {
          sortBy,
          pageSize: DEFAULT_PAGE_SIZE,
          ...(resetData ? {} : { nextCursor: pagination.nextCursor || undefined }),
        }

        const response = await eventAPI.getMyEvents(params)

        if (resetData) {
          setEvents(response.result.content || [])
        } else {
          // 중복 제거하면서 새 데이터 추가
          setEvents((prevEvents) => {
            const existingIds = new Set(prevEvents.map((event) => event.id))
            const newEvents = (response.result.content || []).filter(
              (event) => !existingIds.has(event.id),
            )
            return [...prevEvents, ...newEvents]
          })
        }

        setPagination((prev) => ({
          ...prev,
          nextCursor: response.result.nextCursor,
          hasNext: response.result.hasNext,
          loading: false,
          loadingMore: false,
        }))
      } catch (err) {
        console.error('매니저 이벤트 로드 실패:', err)

        const apiError = err as ApiError
        const errorMessage = getErrorMessage(apiError)
        setError(errorMessage)

        setPagination((prev) => ({
          ...prev,
          loading: false,
          loadingMore: false,
        }))

        // 401 에러인 경우 로그인 페이지로 리다이렉트
        if (apiError?.response?.status === 401) {
          setTimeout(() => {
            navigate('/login')
          }, 2000)
        }
      } finally {
        setLoading(false)
      }
    },
    [navigate, sortBy, pagination.nextCursor],
  )

  // 정렬 변경 핸들러
  const handleSortChange = useCallback((newSort: SortOption) => {
    setSortBy(newSort)
    // 정렬 변경 시 페이지네이션 리셋
    setPagination((prev) => ({
      ...prev,
      nextCursor: null,
      hasNext: false,
    }))
  }, [])

  // 더보기 핸들러
  const handleLoadMore = useCallback(() => {
    if (pagination.hasNext && !pagination.loadingMore) {
      loadEvents(false)
    }
  }, [loadEvents, pagination.hasNext, pagination.loadingMore])

  // 컴포넌트 마운트 시 이벤트 로드
  useEffect(() => {
    loadEvents(true)
  }, [sortBy]) // sortBy 변경 시에도 새로 로드

  // 재시도 핸들러
  const handleRetry = useCallback(() => {
    setPagination((prev) => ({
      ...prev,
      nextCursor: null,
      hasNext: false,
    }))
    loadEvents(true)
  }, [loadEvents])

  // 영통팬싸 세션 생성 핸들러
  const handleCreateVideoSession = useCallback(async (eventId: number) => {
    try {
      console.log('=== 영통팬싸 세션 생성 디버깅 ===')
      console.log('전달받은 eventId:', eventId)
      console.log('eventId 타입:', typeof eventId)
      console.log('API 호출 URL:', `/rooms/events/${eventId}`)

      // 로딩 토스트 시작
      const toastId = toast.loading('영통팬싸 세션을 생성하는 중...')

      const response = await eventAPI.createVideoSession(eventId)

      if (response.isSuccess) {
        console.log('영통팬싸 세션 생성 성공:', response.result)

        const roomCount = response.result.rooms?.length || 0

        // 로딩 토스트를 성공 토스트로 변경
        toast.success(
          `영통팬싸 세션이 생성되었습니다!\n총 ${roomCount}개 룸이 생성됨`,
          { id: toastId },
        )

        // TODO: 필요시 이벤트 목록 새로고침
        // loadEvents(true)
      }
    } catch (err: any) {
      console.error('=== 영통팬싸 세션 생성 에러 ===')
      console.error('eventId:', eventId)
      console.error('전체 에러:', err)
      console.error('요청 URL:', err?.config?.url)
      console.error('요청 메서드:', err?.config?.method)

      // 에러별 토스트 메시지
      if (err?.response?.status === 404) {
        toast.error('이벤트를 찾을 수 없습니다.')
      } else if (err?.response?.status === 400) {
        toast.error('영통팬싸 세션을 생성할 수 없는 상태입니다.')
      } else if (err?.response?.status === 409) {
        toast.error('이미 영통팬싸 세션이 생성되었습니다.')
      } else if (err?.response?.status === 401) {
        toast.error('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        toast.error('매니저 권한이 필요합니다.')
      } else {
        toast.error('영통팬싸 세션 생성에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }, [])


  // 대기실 생성 핸들러
  const handleCreateWaitingRoom = useCallback(async (eventId: number) => {
    try {
      console.log('=== 대기실 생성 디버깅 ===')
      console.log('전달받은 eventId:', eventId)
      console.log('eventId 타입:', typeof eventId)
      console.log('API 호출 URL:', `/events/${eventId}/waiting-rooms`)

      // 로딩 토스트 시작
      const toastId = toast.loading('대기실을 생성하는 중...')

      const response = await eventAPI.createWaitingRoom(eventId)

      if (response.isSuccess) {
        console.log('대기실 생성 성공:', response.result)

        // 로딩 토스트를 성공 토스트로 변경
        toast.success(
          `대기실이 성공적으로 생성되었습니다!\n대기실 ID: ${response.result.waitingRoomInfo.waitingRoomId}`,
          { id: toastId },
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
        toast.error(`API 경로를 확인해주세요.\n요청 URL: ${err?.config?.url}`)
        console.log(
          'API 경로 확인 필요: POST /api/v1/events/{eventId}/waiting-rooms',
        )
      } else if (err?.response?.status === 409) {
        // 이미 생성된 대기실이 있는 경우
        toast.error('이미 만들어진 대기실이 있습니다.')
      } else if (err?.response?.status === 401) {
        toast.error('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        toast.error('매니저 권한이 필요합니다.')
      } else {
        toast.error('대기실 생성에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }, [])

  // 팬 입장 시작 핸들러
  const handleStartFanEntry = useCallback(async (eventId: number) => {
    try {
      console.log('=== 팬 입장 시작 디버깅 ===')
      console.log('전달받은 eventId:', eventId)
      console.log('eventId 타입:', typeof eventId)
      console.log('API 호출 URL:', `/rooms/events/${eventId}/start`)

      // 로딩 토스트 시작
      const toastId = toast.loading('팬 입장을 시작하는 중...')

      const response = await eventAPI.startFanEntry(eventId)

      if (response.isSuccess) {
        console.log('팬 입장 시작 성공:', response.result)

        // 로딩 토스트를 성공 토스트로 변경
        toast.success('팬 입장이 시작되었습니다!', { id: toastId })

        // TODO: 필요시 이벤트 목록 새로고침
        // loadEvents(true)
      }
    } catch (err: any) {
      console.error('=== 팬 입장 시작 에러 ===')
      console.error('eventId:', eventId)
      console.error('전체 에러:', err)
      console.error('요청 URL:', err?.config?.url)
      console.error('요청 메서드:', err?.config?.method)
      console.error('응답 상태:', err?.response?.status)
      console.error('응답 데이터:', err?.response?.data)
      console.error('응답 헤더:', err?.response?.headers)

      // 에러별 토스트 메시지
      if (err?.response?.status === 404) {
        toast.error('이벤트를 찾을 수 없습니다.')
      } else if (err?.response?.status === 400) {
        const errorMessage =
          err?.response?.data?.message || '팬 입장을 시작할 수 없는 상태입니다.'
        toast.error(errorMessage)
        console.log('400 에러 상세:', err?.response?.data)
      } else if (err?.response?.status === 409) {
        toast.error('이미 팬 입장이 시작되었습니다.')
      } else if (err?.response?.status === 401) {
        toast.error('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        toast.error('매니저 권한이 필요합니다.')
      } else if (err?.response?.status === 500) {
        const errorMessage =
          err?.response?.data?.message || '서버 내부 오류가 발생했습니다.'
        toast.error(`서버 오류: ${errorMessage}`)
        console.log('500 에러 상세:', err?.response?.data)
      } else {
        toast.error('팬 입장 시작에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }, [])

  // 대기실 세션 종료 핸들러
  const handleEndWaitingRoom = useCallback(async (eventId: number) => {
    try {
      console.log('=== 대기실 세션 종료 디버깅 ===')
      console.log('전달받은 eventId:', eventId)

      // 로딩 토스트 시작
      const toastId = toast.loading('대기실 세션을 종료하는 중...')

      // 실제 API 호출
      const response = await eventAPI.endWaitingRoom(eventId)
      
      if (response.isSuccess) {
        toast.success('대기실 세션이 종료되었습니다!', { id: toastId })
        
        // 필요시 이벤트 목록 새로고침
        // loadEvents(true)
      }
    } catch (err: any) {
      console.error('=== 대기실 세션 종료 에러 ===')
      console.error('eventId:', eventId)
      console.error('전체 에러:', err)

      if (err?.response?.status === 404) {
        toast.error('대기실을 찾을 수 없습니다.')
      } else if (err?.response?.status === 401) {
        toast.error('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        toast.error('매니저 권한이 필요합니다.')
      } else {
        toast.error('대기실 세션 종료에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }, [])

  // 영통팬싸 세션 종료 핸들러
  const handleEndVideoSession = useCallback(async (eventId: number) => {
    try {
      console.log('=== 영통팬싸 세션 종료 디버깅 ===')
      console.log('전달받은 eventId:', eventId)

      // 로딩 토스트 시작
      const toastId = toast.loading('영통팬싸 세션을 종료하는 중...')

      // 실제 API 호출
      const response = await eventAPI.endVideoSession(eventId)
      
      if (response.isSuccess) {
        toast.success('영통팬싸 세션이 종료되었습니다!', { id: toastId })
        
        // 필요시 이벤트 목록 새로고침
        // loadEvents(true)
      }
    } catch (err: any) {
      console.error('=== 영통팬싸 세션 종료 에러 ===')
      console.error('eventId:', eventId)
      console.error('전체 에러:', err)

      if (err?.response?.status === 404) {
        toast.error('영상통화 세션을 찾을 수 없습니다.')
      } else if (err?.response?.status === 401) {
        toast.error('로그인이 필요합니다.')
      } else if (err?.response?.status === 403) {
        toast.error('매니저 권한이 필요합니다.')
      } else {
        toast.error('영통팬싸 세션 종료에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }, [])

  return {
    events,
    filteredEvents,
    loading,
    loadingMore: pagination.loadingMore,
    error,
    activeTab,
    searchQuery,
    sortBy,
    hasNext: pagination.hasNext,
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
  }
}
