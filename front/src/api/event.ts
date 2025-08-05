import apiClient from './axios';
import type { EventCreateResponse, EventListResponse, EventDetailResponse } from '../types/event';
import type { Photobook } from '../types/photobook';

export const eventAPI = {
  // 이벤트 생성
  createEvent: async (formData: FormData): Promise<EventCreateResponse> => {
    const response = await apiClient.post('/events', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // 이벤트 목록 조회
  getEvents: async (): Promise<EventListResponse> => {
    const response = await apiClient.get('/events');
    return response.data;
  },

  // 이벤트 상세 조회
  getEvent: async (id: string): Promise<EventDetailResponse> => {
    const response = await apiClient.get(`/events/${id}`);
    return response.data;
  },

  // 이벤트 수정
  updateEvent: async (id: string, formData: FormData): Promise<EventCreateResponse> => {
    const response = await apiClient.put(`/events/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // 이벤트 삭제
  deleteEvent: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.delete(`/events/${id}`);
    return response.data;
  },

  // 내 아카이브 목록 조회
  getMyArchives: async (): Promise<{ success: boolean; data: Photobook[] }> => {
    const response = await apiClient.get('/photobooks');
    return response.data;
  },

  // 아카이브 상세 조회
  getArchiveDetail: async (id: string): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(`/photobooks/${id}`);
    return response.data;
  },
}; 