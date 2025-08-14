// src/hooks/events/useMyEvents.ts

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventAPI } from '@/api/event'
import { useEventFilters } from './useEventFilters'
import { getUserRole, isArtist, isFan } from '@/utils/auth'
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

interface UseMyEventsReturn {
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
  handleJoinVideoCall: (eventId: number) => void
  handleWriteScript: (eventId: number) => void
}

const DEFAULT_PAGE_SIZE = 10

export const useMyEvents = (): UseMyEventsReturn => {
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
      return '접근 권한이 없습니다.'
    } else if (err?.response?.status === 404) {
      return '참여한 이벤트를 찾을 수 없습니다.'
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
        console.error('내 이벤트 로드 실패:', err)

        const apiError = err as ApiError
        const errorMessage = getErrorMessage(apiError)
        setError(errorMessage)

        setPagination((prev) => ({
          ...prev,
          loading: false,
          loadingMore: false,
        }))

        // 401 에러인 경우 로그인 페이지로 리다이렉트
        // axios 인터셉터에서 처리된 에러도 확인
        if (apiError?.response?.status === 401 || errorMessage.includes('로그인이 필요')) {
          console.log('401 에러 감지, 로그인 페이지로 이동')
          setTimeout(() => {
            navigate('/login', { replace: true })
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

  // 아티스트용 영상통화 입장 핸들러
  const handleArtistJoin = useCallback(
    async (eventId: number) => {
      try {
        console.log('=== 아티스트 영상통화 토큰 발급 시작 ===')
        console.log('eventId:', eventId)

        const response = await eventAPI.getArtistVideoRoomToken(eventId)

        if (response.isSuccess) {
          console.log('아티스트 토큰 발급 성공:', response.result)

          // 성공 시 아티스트 영상통화 페이지로 이동
          console.log(
            `아티스트 영상통화 페이지로 이동: /artist-video-room/${eventId}`,
          )
          navigate(`/artist-video-room/${eventId}`)
        }
      } catch (err: any) {
        console.error('=== 아티스트 토큰 발급 에러 ===')
        console.error('eventId:', eventId)
        console.error('전체 에러:', err)

        if (err?.response?.status === 404) {
          alert(
            '영상통화 세션이 아직 생성되지 않았습니다.\n매니저가 영상통화를 준비할 때까지 기다려주세요.',
          )
        } else if (err?.response?.status === 401) {
          alert('로그인이 필요합니다.')
        } else if (err?.response?.status === 403) {
          alert('접근 권한이 없습니다.')
        } else {
          alert('영상통화 입장에 실패했습니다. 다시 시도해주세요.')
        }
      }
    },
    [navigate],
  )

  // 팬용 대기실 입장 핸들러
  const handleFanJoin = useCallback(
    async (eventId: number) => {
      try {
        console.log('=== 팬 대기실 토큰 발급 시작 ===')
        console.log('eventId:', eventId)

        const response = await eventAPI.getFanWaitingRoomToken(eventId)

        if (response.isSuccess) {
          console.log('팬 토큰 발급 성공:', response.result)

          // 성공 시 대기실 페이지로 이동
          console.log(`대기실 페이지로 이동: /waiting-room/${eventId}`)
          navigate(`/waiting-room/${eventId}`)
        }
      } catch (err: any) {
        console.error('=== 팬 토큰 발급 에러 ===')
        console.error('eventId:', eventId)
        console.error('전체 에러:', err)

        if (err?.response?.status === 404) {
          alert(
            '대기실이 아직 생성되지 않았습니다.\n매니저가 대기실을 생성할 때까지 기다려주세요.',
          )
        } else if (err?.response?.status === 401) {
          alert('로그인이 필요합니다.')
        } else if (err?.response?.status === 403) {
          alert('참여 권한이 없습니다.')
        } else {
          alert('대기실 입장에 실패했습니다. 다시 시도해주세요.')
        }
      }
    },
    [navigate],
  )

  // 영상통화 입장 핸들러 (사용자 타입별 분기)
  const handleJoinVideoCall = useCallback(
    async (eventId: number) => {
      try {
        const userRole = getUserRole()
        console.log('=== 영상통화 입장 요청 ===')
        console.log('사용자 role:', userRole)
        console.log('eventId:', eventId)

        if (!userRole) {
          alert('사용자 정보를 확인할 수 없습니다. 다시 로그인해주세요.')
          return
        }

        if (isArtist()) {
          console.log('아티스트로 영상통화 입장')
          await handleArtistJoin(eventId)
        } else if (isFan()) {
          console.log('팬으로 대기실 입장')
          await handleFanJoin(eventId)
        } else {
          console.warn('알 수 없는 사용자 타입:', userRole)
          alert('사용자 권한을 확인할 수 없습니다.')
        }
      } catch (error) {
        console.error('영상통화 입장 처리 중 오류:', error)
        alert('영상통화 입장 중 오류가 발생했습니다.')
      }
    },
    [handleArtistJoin, handleFanJoin],
  )

  // 대본 작성 핸들러
  const handleWriteScript = useCallback((eventId: number) => {
    navigate(`/script/${eventId}`)
  }, [navigate])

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
    handleJoinVideoCall,
    handleWriteScript,
  }
}
