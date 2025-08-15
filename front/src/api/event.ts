// src/api/event.ts

import apiClient from './axios'
import type {
  EventCreateResponse,
  EventListResponse,
  EventDetailResponse,
  NoticeResponse,
  Event,
} from '@/types/event'
import type { ApiResponse, ConnectionTokenResponse } from '@/types/common'
import type { Photobook, PhotobookListResponse } from '@/types/photobook'
import type { WaitingRoomResponse, FanTokenResponse } from '@/types/waitingRoom'
import type { ArtistTokenResponse } from '@/types/artist-videoRoom'

// ==================== API 엔드포인트 상수 ====================
const EVENT_ENDPOINTS = {
  // 이벤트 CRUD
  EVENTS: '/events',
  EVENT_DETAIL: (id: string) => `/events/${id}`,
  EVENT_UPDATE: (id: string) => `/events/${id}`,
  EVENT_DELETE: (id: string) => `/events/${id}`,
  // 이벤트 참여 아티스트
  EVENT_ARTISTS: (eventId: string) => `/events/${eventId}/artists`,
  // 사용자별 이벤트 조회
  MY_EVENTS: '/events/my-events',
  MANAGER_EVENTS: '/manager/events',
  // 이벤트 관련 기능
  EVENT_NOTICES: (eventId: string) => `/events/${eventId}/notices`,
  // 대기실 관련
  CREATE_WAITING_ROOM: (eventId: number) =>
    `/rooms/waiting-room/events/${eventId}`,
  FAN_WAITING_ROOM_TOKEN: (eventId: number) =>
    `/rooms/waiting-room/events/${eventId}/fans`,
  ARTIST_VIDEO_ROOM_TOKEN: (eventId: number) => `/rooms/events/${eventId}`,
  // 아카이브 관련
  PHOTOBOOKS: '/photobooks',
  PHOTOBOOK_DETAIL: (id: string) => `/photobooks/${id}/smile/view-mode`,
} as const

// 세션 종료 엔드포인트 추가
const END_WAITING_ROOM: (eventId: number) => string = (eventId) =>
  `/rooms/waiting-room/events/${eventId}`
const END_VIDEO_SESSION: (eventId: number) => string = (eventId) =>
  `/rooms/events/${eventId}`

export const eventAPI = {
  // ==================== 이벤트 CRUD ====================

  /**
   * 이벤트 생성 (FormData 사용 - 파일 업로드 포함)
   */
  createEvent: async (formData: FormData): Promise<EventCreateResponse> => {
    const response = await apiClient.post(EVENT_ENDPOINTS.EVENTS, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 파일 업로드를 위해 타임아웃 증가
    })
    return response.data
  },

  /**
   * 전체 이벤트 목록 조회
   * 페이지네이션 파라미터 추가
   */
  getEvents: async (nextCursor?: number, pageSize: number = 16): Promise<EventListResponse> => {
    const params = nextCursor ? { nextCursor, pageSize } : { pageSize }
    const response = await apiClient.get(EVENT_ENDPOINTS.EVENTS, { params })
    return response.data
  },

  /**
   * 이벤트 상세 조회
   * id를 number로 받도록 수정 (실제 서버에서 number 타입)
   */
  getEvent: async (id: string): Promise<EventDetailResponse> => {
    const response = await apiClient.get(EVENT_ENDPOINTS.EVENT_DETAIL(id))
    const data = response.data as {
      httpStatus: string
      isSuccess: boolean
      message: string
      code: number
      result: {
        managerUuid?: string
        name: string
        imageUrl: string
        startAt: string
        endAt: string
        calltime?: number
        breaktime?: number
        description?: string
      }
    }

    // 상태 계산: 시간 기준으로 WAITING/ONAIR/ENDED 유추
    const now = new Date()
    const startAtDate = new Date(data.result.startAt)
    const endAtDate = new Date(data.result.endAt)
    let status: Event['status'] = 'WAITING'
    if (!isNaN(startAtDate.getTime()) && !isNaN(endAtDate.getTime())) {
      if (now < startAtDate) status = 'WAITING'
      else if (now >= startAtDate && now <= endAtDate) status = 'ONGOING'
      else status = 'ENDED'
    }

    const mapped: EventDetailResponse = {
      httpStatus: data.httpStatus,
      isSuccess: data.isSuccess,
      message: data.message,
      code: data.code,
      result: {
        id: Number(id),
        name: data.result.name,
        imageUrl: data.result.imageUrl,
        startAt: data.result.startAt,
        endAt: data.result.endAt,
        status,
        description: data.result.description,
        calltime: data.result.calltime,
        breaktime: data.result.breaktime,
        managerUuId: data.result.managerUuid,
      },
    }

    return mapped
  },

  /**
   * 이벤트 수정
   * id를 number로 받도록 수정
   */
  updateEvent: async (
    id: number,
    formData: FormData,
  ): Promise<EventCreateResponse> => {
    const response = await apiClient.put(
      EVENT_ENDPOINTS.EVENT_UPDATE(id.toString()),
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    )
    return response.data
  },

  /**
   * 이벤트에 참여할 아티스트 목록 조회
   */
  getEventArtists: async (
    eventId: string,
  ): Promise<{
    httpStatus: string
    isSuccess: boolean
    message: string
    code: number
    result: Array<{
      artistUuid: string
      artistName: string
      profileImageUrl?: string
      order: number
    }>
  }> => {
    const response = await apiClient.get(EVENT_ENDPOINTS.EVENT_ARTISTS(eventId))
    return response.data
  },

  /**
   * 이벤트 삭제
   * id를 number로 받도록 수정
   */
  deleteEvent: async (
    id: number,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(
      EVENT_ENDPOINTS.EVENT_DELETE(id.toString()),
    )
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
      const response = await apiClient.get(EVENT_ENDPOINTS.MY_EVENTS, { params })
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
      const response = await apiClient.get(EVENT_ENDPOINTS.MANAGER_EVENTS)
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
  getEventNotices: async (eventId: string): Promise<NoticeResponse> => {
    const response = await apiClient.get(EVENT_ENDPOINTS.EVENT_NOTICES(eventId))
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
        EVENT_ENDPOINTS.CREATE_WAITING_ROOM(eventId),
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
        EVENT_ENDPOINTS.FAN_WAITING_ROOM_TOKEN(eventId),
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
      const response = await apiClient.get(
        EVENT_ENDPOINTS.ARTIST_VIDEO_ROOM_TOKEN(eventId),
      )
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

  /**
   * 대기실 세션 종료
   * DELETE /api/v1/rooms/waiting-room/events/{eventId}
   */
  endWaitingRoom: async (eventId: number): Promise<ApiResponse> => {
    try {
      const response = await apiClient.delete(END_WAITING_ROOM(eventId))
      return response.data
    } catch (error) {
      console.error('대기실 세션 종료 실패:', error)
      throw error
    }
  },

  /**
   * 영통팬싸 세션 종료
   * DELETE /api/v1/rooms/events/{eventId}
   */
  endVideoSession: async (eventId: number): Promise<ApiResponse> => {
    try {
      const response = await apiClient.delete(END_VIDEO_SESSION(eventId))
      return response.data
    } catch (error) {
      console.error('영통팬싸 세션 종료 실패:', error)
      throw error
    }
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
  getMyArchives: async (): Promise<PhotobookListResponse> => {
    const response = await apiClient.get(EVENT_ENDPOINTS.PHOTOBOOKS)
    return response.data
  },

  /**
   * 아카이브 상세 조회
   * id를 number로 받도록 수정
   */
  getArchiveDetail: async (
    id: number,
  ): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(
      EVENT_ENDPOINTS.PHOTOBOOK_DETAIL(id.toString()),
    )
    return response.data
  },

  /**
   * 이벤트의 포토북 정보 조회
   * eventId로 해당 이벤트의 포토북 정보를 가져옴
   */
  getPhotobookByEventId: async (
    eventId: number,
  ): Promise<{
    httpStatus: string
    isSuccess: boolean
    message: string
    code: number
    result: number
  }> => {
    try {
      const response = await apiClient.get(`/photobooks/events/${eventId}`)
      return response.data
    } catch (error) {
      console.error('포토북 정보 조회 실패:', error)
      throw error
    }
  },

  /**
   * 실시간 포토북 사진 업로드
   * PhotoMode에서 촬영한 사진을 서버에 업로드
   */
  uploadPhotobookCapture: async (
    photobookId: number,
    artistUuid: string,
    imageBlob: Blob,
  ): Promise<ApiResponse> => {
    try {
      const formData = new FormData()
      formData.append('photobookId', photobookId.toString())
      formData.append('artistUuid', artistUuid)
      formData.append('image', imageBlob, 'capture.jpg')

      const response = await apiClient.post(
        '/photobooks/captures/live',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )
      return response.data
    } catch (error) {
      console.error('포토북 사진 업로드 실패:', error)
      throw error
    }
  },

  /**
   * 웃음 탐지 포토북 사진 업로드
   * 웃음이 감지되었을 때 자동으로 촬영된 사진을 서버에 업로드
   */
  uploadSmileCapture: async (
    photobookId: number,
    artistUuid: string,
    imageBlob: Blob,
  ): Promise<ApiResponse> => {
    try {
      const formData = new FormData()
      formData.append('photobookId', photobookId.toString())
      formData.append('artistUuid', artistUuid)
      formData.append('image', imageBlob, 'smile-capture.jpg')

      const response = await apiClient.post(
        '/photobooks/captures/smile',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )
      return response.data
    } catch (error) {
      console.error('웃음 탐지 사진 업로드 실패:', error)
      throw error
    }
  },

  /**
   * 이벤트 그룹 이미지 조회
   * 대기실에서 아티스트캠에 표시할 그룹 이미지를 가져옴
   */
  getGroupImage: async (eventId: number): Promise<{
    httpStatus: string
    isSuccess: boolean
    message: string
    code: number
    result: string
  }> => {
    try {
      const response = await apiClient.get(`/events/${eventId}/group-image`)
      return response.data
    } catch (error) {
      console.error('그룹 이미지 조회 실패:', error)
      throw error
    }
  },
}
