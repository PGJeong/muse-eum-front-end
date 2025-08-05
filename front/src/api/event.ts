// src/api/event.ts

import apiClient from './axios'
import type {
  EventCreateResponse,
  EventListResponse,
  EventDetailResponse,
  NoticeResponse,
} from '@/types/event'
import type { Photobook } from '@/types/photobook'
import type { WaitingRoomResponse } from '@/types/waitingRoom'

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
   */
  getEvents: async (): Promise<EventListResponse> => {
    const response = await apiClient.get('/events')
    return response.data
  },

  /**
   * 이벤트 상세 조회
   */
  getEvent: async (id: string): Promise<EventDetailResponse> => {
    const response = await apiClient.get(`/events/${id}`)
    return response.data
  },

  /**
   * 이벤트 수정
   */
  updateEvent: async (
    id: string,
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
   */
  deleteEvent: async (
    id: string,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/events/${id}`)
    return response.data
  },

  // ==================== 사용자별 이벤트 조회 ====================

  /**
   * 내가 참여하는 이벤트 목록 조회 (팬용)
   * 인증된 사용자만 호출 가능
   */
  getMyEvents: async (): Promise<EventListResponse> => {
    try {
      const response = await apiClient.get('/events/myevents')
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
   */
  getEventNotices: async (eventId: string): Promise<NoticeResponse> => {
    const response = await apiClient.get(`/events/${eventId}/notices`)
    return response.data
  },

  /**
   * 대기실 생성
   * 매니저만 호출 가능
   */
  createWaitingRoom: async (eventId: number): Promise<WaitingRoomResponse> => {
    try {
      const response = await apiClient.post(
        `/rooms/waiting-room/events/${eventId}`,
      )

      return response.data
    } catch (error) {
      console.error('대기실 생성 실패:', error)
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
   */
  getArchiveDetail: async (
    id: string,
  ): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(`/photobooks/${id}`)
    return response.data
  },
}
