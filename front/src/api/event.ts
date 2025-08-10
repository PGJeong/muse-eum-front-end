// src/api/event.ts

import apiClient from './axios'
import type {
  EventCreateResponse,
  EventListResponse,
  EventDetailResponse,
  NoticeResponse,
} from '@/types/event'
import type { Photobook } from '@/types/photobook'
import type { WaitingRoomResponse, FanTokenResponse } from '@/types/waitingRoom'
import type { ArtistTokenResponse } from '@/types/artist-videoRoom'

export const eventAPI = {
  // ==================== 이벤트 CRUD ====================

  /**
   * 이벤트 생성 (FormData 사용 - 파일 업로드 포함)
   */
  createEvent: async (formData: FormData): Promise<EventCreateResponse> => {
    const response = await apiClient.post('/events', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 파일 업로드를 위해 타임아웃 증가
    })
    return response.data
  },

  /**
   * 이벤트 생성 (JSON 사용 - 파일 업로드 없음)
   */
  createEventJson: async (eventInfo: any): Promise<EventCreateResponse> => {
    const response = await apiClient.post('/events', eventInfo, {
      headers: {
        'Content-Type': 'application/json',
      },
    })
    return response.data
  },

  /**
   * 전체 이벤트 목록 조회
   * 페이지네이션 파라미터 추가
   */
  getEvents: async (params?: {
    keyword?: string
    sortBy?: string
    status?: string
    nextCursor?: number
    pageSize?: number
    pageNo?: number
  }): Promise<EventListResponse> => {
    const response = await apiClient.get('/events', { params })
    return response.data
  },

  /**
   * 이벤트 상세 조회
   * id를 number로 받도록 수정 (실제 서버에서 number 타입)
   */
  getEvent: async (id: number): Promise<EventDetailResponse> => {
    const response = await apiClient.get(`/events/${id}`)
    return response.data
  },

  /**
   * 이벤트 수정
   * id를 number로 받도록 수정
   */
  updateEvent: async (
    id: number,
    formData: FormData,
  ): Promise<EventCreateResponse> => {
    const response = await apiClient.put(`/events/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  /**
   * 이벤트 삭제
   * id를 number로 받도록 수정
   */
  deleteEvent: async (
    id: number,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/events/${id}`)
    return response.data
  },

  // ==================== 사용자별 이벤트 조회 ====================

  /**
   * 내가 참여하는 이벤트 목록 조회 (팬용)
   * 인증된 사용자만 호출 가능
   * 🆕 페이지네이션 및 정렬 파라미터 추가
   */
  getMyEvents: async (params?: {
    keyword?: string
    sortBy?: string
    status?: string
    nextCursor?: number
    pageSize?: number
    pageNo?: number
  }): Promise<EventListResponse> => {
    try {
      // 백엔드 측에서 myevents -> my-events 로 변경됨
      const response = await apiClient.get('/events/my-events', { params })
      return response.data
    } catch (error) {
      console.error('내 이벤트 조회 실패:', error)
      throw error
    }
  },

  /**
   * 매니저가 관리하는 이벤트 목록 조회 (매니저용)
   * 매니저 권한이 필요
   */
  getManagerEvents: async (): Promise<EventListResponse> => {
    try {
      const response = await apiClient.get('/manager/events')
      return response.data
    } catch (error) {
      console.error('매니저 이벤트 조회 실패:', error)
      throw error
    }
  },

  // ==================== 이벤트 관련 기능 ====================

  /**
   * 이벤트 공지사항 조회
   * eventId를 number로 받도록 수정
   */
  getEventNotices: async (eventId: number): Promise<NoticeResponse> => {
    const response = await apiClient.get(`/events/${eventId}/notices`)
    return response.data
  },

  /**
   * 대기실 생성
   * 매니저만 호출 가능
   */
  createWaitingRoom: async (eventId: number): Promise<WaitingRoomResponse> => {
    try {
      // 여기서 엔드포인트 경로를 변경하세요!
      // 현재: /events/${eventId}/waiting-rooms
      // 예시들:

      // 옵션 1: 단수형
      // const response = await apiClient.post(`/events/${eventId}/waiting-room`)

      // 옵션 2: 다른 구조
      // const response = await apiClient.post(`/waiting-rooms/${eventId}`)

      // 옵션 3: 매니저 전용 경로
      // const response = await apiClient.post(`/manager/events/${eventId}/waiting-rooms`)

      // 현재 경로 (수정하세요!)
      const response = await apiClient.post(
        `/rooms/waiting-room/events/${eventId}`,
      )

      return response.data
    } catch (error) {
      console.error('대기실 생성 실패:', error)
      throw error
    }
  },

  /**
   * 팬용 대기실 입장 토큰 발급
   * 팬만 호출 가능
   */
  getFanWaitingRoomToken: async (
    eventId: number,
  ): Promise<FanTokenResponse> => {
    try {
      const response = await apiClient.get(
        `/rooms/waiting-room/events/${eventId}/fans`,
      )
      return response.data
    } catch (error) {
      console.error('팬 대기실 토큰 발급 실패:', error)
      throw error
    }
  },

  /**
   * 영통팬싸 세션 생성 (매니저용)
   * 매니저가 이벤트의 영상통화 세션을 생성하는 API
   */
  createVideoSession: async (eventId: number): Promise<ApiResponse> => {
    try {
      const response = await apiClient.post(`/rooms/events/${eventId}`)
      return response.data
    } catch (error) {
      console.error('영통팬싸 세션 생성 실패:', error)
      throw error
    }
  },

  /**
   * 아티스트용 영상통화 입장 토큰 발급
   * 아티스트만 호출 가능
   */
  getArtistVideoRoomToken: async (
    eventId: number,
  ): Promise<ArtistTokenResponse> => {
    try {
      const response = await apiClient.get(`/rooms/events/${eventId}`)
      return response.data
    } catch (error) {
      console.error('아티스트 영상통화 토큰 발급 실패:', error)
      throw error
    }
  },

  startFanEntry: async (eventId: number): Promise<ApiResponse> => {
    const response = await apiClient.post(`/rooms/events/${eventId}/start`)
    return response.data
  },

  getFanConnectionToken: async (
    eventId: number,
    artistUuid: string,
  ): Promise<ConnectionTokenResponse> => {
    try {
      const response = await apiClient.get(
        `/rooms/events/${eventId}/artists/${artistUuid}`,
      )
      return response.data
    } catch (error) {
      console.error('팬 토큰 발급 실패:', error)
      throw error
    }
  },

  // ==================== 아카이브 관련 ====================

  /**
   * 내 아카이브 목록 조회
   */
  getMyArchives: async (): Promise<{ success: boolean; data: Photobook[] }> => {
    const response = await apiClient.get('/photobooks')
    return response.data
  },

  /**
   * 아카이브 상세 조회
   * id를 number로 받도록 수정
   */
  getArchiveDetail: async (
    id: number,
  ): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(`/photobooks/${id}`)
    return response.data
  },
}
