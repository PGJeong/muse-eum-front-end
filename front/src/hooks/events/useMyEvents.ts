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


export const useMyEvents = (): UseMyEventsReturn => {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 페이지네이션 상태
  const [loadingMore, setLoadingMore] = useState(false)
  // const [nextCursor, setNextCursor] = useState<number | undefined>(undefined)
  // const [hasNext, setHasNext] = useState(false)
  
  // 표시할 이벤트 개수 관리
  const [displayCount, setDisplayCount] = useState(10)

  const navigate = useNavigate()

  // 필터링 훅 사용
  const { filteredEvents: allFilteredEvents, activeTab, searchQuery, sortBy, setActiveTab, handleSearch, handleSortChange } =
    useEventFilters({ events })
  
  // 표시할 이벤트만 slice
  const filteredEvents = allFilteredEvents.slice(0, displayCount)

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

  // 모든 페이지의 이벤트 데이터를 재귀적으로 로드
  const loadAllEvents = useCallback(async (cursor?: number, accumulatedEvents: Event[] = []): Promise<Event[]> => {
    try {
      const response = await eventAPI.getMyEvents(cursor ? { nextCursor: cursor } : undefined)
      const newEvents = [...accumulatedEvents, ...(response.result.content || [])]
      
      // 다음 페이지가 있으면 재귀적으로 로드
      if (response.result.hasNext && response.result.nextCursor) {
        return loadAllEvents(response.result.nextCursor, newEvents)
      }
      
      return newEvents
    } catch (err) {
      console.error('이벤트 페이지 로드 실패:', err)
      throw err
    }
  }, [])

  // 이벤트 데이터 로드 (초기 로드 - 모든 페이지)
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      console.log('모든 이벤트 페이지 로드 시작...')
      const allEvents = await loadAllEvents()
      console.log(`총 ${allEvents.length}개의 이벤트 로드 완료`)
      
      setEvents(allEvents)
      // setHasNext(false) // 모든 데이터를 이미 가져왔으므로 false
      // setNextCursor(undefined)
    } catch (err) {
      console.error('내 이벤트 로드 실패:', err)

      const apiError = err as ApiError
      const errorMessage = getErrorMessage(apiError)
      setError(errorMessage)

      // 401 에러인 경우 로그인 페이지로 리다이렉트
      if (apiError?.response?.status === 401 || errorMessage.includes('로그인이 필요')) {
        console.log('401 에러 감지, 로그인 페이지로 이동')
        setTimeout(() => {
          navigate('/login', { replace: true })
        }, 2000)
      }
    } finally {
      setLoading(false)
    }
  }, [navigate, loadAllEvents])

  // 더 많은 이벤트 표시 (displayCount 증가)
  const loadMoreEvents = useCallback(() => {
    setDisplayCount(prev => prev + 10)
  }, [])

  // 더보기 핸들러
  const handleLoadMore = useCallback(() => {
    setLoadingMore(true)
    // 약간의 딜레이를 주어 로딩 애니메이션 표시
    setTimeout(() => {
      loadMoreEvents()
      setLoadingMore(false)
    }, 300)
  }, [loadMoreEvents])

  // 컴포넌트 마운트 시 이벤트 로드
  useEffect(() => {
    loadEvents()
  }, [loadEvents])
  
  // 필터나 검색어 변경 시 displayCount 초기화
  useEffect(() => {
    setDisplayCount(10)
  }, [activeTab, searchQuery, sortBy])

  // 재시도 핸들러
  const handleRetry = useCallback(() => {
    loadEvents()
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
    loadingMore,
    error,
    activeTab,
    searchQuery,
    sortBy,
    hasNext: displayCount < allFilteredEvents.length, // 더 표시할 이벤트가 있는지 확인
    setActiveTab,
    handleSearch,
    handleSortChange,
    handleRetry,
    handleLoadMore,
    handleJoinVideoCall,
    handleWriteScript,
  }
}
