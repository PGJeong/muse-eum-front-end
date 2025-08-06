import apiClient from './axios'
// 🆕 NoticeResponse 타입 추가 import
import type {
  EventCreateResponse,
  EventListResponse,
  EventDetailResponse,
  NoticeResponse,
} from '../types/event'
import type { Photobook } from '../types/photobook'

export const eventAPI = {
  // 이벤트 생성 (FormData 사용)
  createEvent: async (formData: FormData): Promise<EventCreateResponse> => {
    const response = await apiClient.post('/events', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 30000, // 파일 업로드를 위해 타임아웃 증가
    })
    return response.data
  },

  // 이벤트 생성 (JSON 사용) - 새로 추가
  createEventJson: async (eventInfo: any): Promise<EventCreateResponse> => {
    const response = await apiClient.post('/events', eventInfo, {
      headers: {
        'Content-Type': 'application/json',
      },
    })
    return response.data
  },

  // 이벤트 목록 조회
  getEvents: async (): Promise<EventListResponse> => {
    const response = await apiClient.get('/events')
    return response.data
  },

  // 이벤트 상세 조회
  getEvent: async (id: string): Promise<EventDetailResponse> => {
    const response = await apiClient.get(`/events/${id}`)
    return response.data
  },

  // 🆕 이벤트 공지사항 조회 - 새로 추가된 메소드
  getEventNotices: async (eventId: string): Promise<NoticeResponse> => {
    const response = await apiClient.get(`/events/${eventId}/notices`)
    return response.data
  },

  // 이벤트 수정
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

  // 이벤트 삭제
  deleteEvent: async (
    id: string,
  ): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/events/${id}`)
    return response.data
  },

  /**
   * 내가 참여하는 이벤트 목록 조회
   * 인증된 사용자만 호출 가능
   */
  getMyEvents: async () => {
    try {
      // 백엔드 측에서 myevents -> my-events 로 변경됨
      const response = await apiClient.get('/events/my-events')
      return response.data
    } catch (error) {
      console.error('내 이벤트 조회 실패:', error)
      throw error
    }
  },

  // 내 아카이브 목록 조회
  getMyArchives: async (): Promise<{ success: boolean; data: Photobook[] }> => {
    const response = await apiClient.get('/photobooks')
    return response.data
  },

  // 아카이브 상세 조회
  getArchiveDetail: async (
    id: string,
  ): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(`/photobooks/${id}`)
    return response.data
  },
}
