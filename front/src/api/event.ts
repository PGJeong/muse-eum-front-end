import apiClient from './axios';
import type { EventCreateResponse, EventListResponse, EventDetailResponse } from '../types/event';
import type { Photobook } from '../types/photobook';

// TODO: 백엔드 CORS 정책 해결 후 실제 API 호출로 변경 필요
// 현재는 개발 환경에서 테스트를 위해 mock 데이터를 사용

// Mock 데이터 정의
const mockArchives: Photobook[] = [
  {
    id: '1',
    title: 'NewJeans 1st EP "New Jeans"',
    artist: 'NewJeans',
    coverImage: 'https://via.placeholder.com/300x400/6366f1/ffffff?text=NewJeans',
    releaseDate: '2022-08-01',
    eventName: 'NewJeans 데뷔 쇼케이스',
    members: [
      {
        id: '1',
        name: '김지은',
        photos: Array.from({ length: 8 }, (_, i) => ({
          id: `photo-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        smileDetectionPhotos: Array.from({ length: 4 }, (_, i) => ({
          id: `smile-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 10}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
          id: `realtime-1-${i}`,
          url: `https://picsum.photos/400/300?random=${i + 20}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
      },
      {
        id: '2',
        name: '박민수',
        photos: Array.from({ length: 8 }, (_, i) => ({
          id: `photo-2-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 30}`,
          memberId: '2',
          timestamp: new Date().toISOString()
        })),
        smileDetectionPhotos: Array.from({ length: 4 }, (_, i) => ({
          id: `smile-2-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 40}`,
          memberId: '2',
          timestamp: new Date().toISOString()
        })),
        realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
          id: `realtime-2-${i}`,
          url: `https://picsum.photos/400/300?random=${i + 50}`,
          memberId: '2',
          timestamp: new Date().toISOString()
        })),
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
      }
    ],
    smileDetectionCompleted: true
  },
  {
    id: '2',
    title: 'NewJeans 2nd EP "Get Up"',
    artist: 'NewJeans',
    coverImage: 'https://via.placeholder.com/300x400/ec4899/ffffff?text=Get+Up',
    releaseDate: '2023-07-21',
    eventName: 'NewJeans 컴백 쇼케이스',
    members: [
      {
        id: '1',
        name: '김지은',
        photos: Array.from({ length: 8 }, (_, i) => ({
          id: `photo-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 100}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        smileDetectionPhotos: Array.from({ length: 4 }, (_, i) => ({
          id: `smile-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 110}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
          id: `realtime-1-${i}`,
          url: `https://picsum.photos/400/300?random=${i + 120}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
      }
    ],
    smileDetectionCompleted: false
  },
  {
    id: '3',
    title: 'IVE 1st EP "I\'ve IVE"',
    artist: 'IVE',
    coverImage: 'https://via.placeholder.com/300x400/f59e0b/ffffff?text=IVE',
    releaseDate: '2023-04-10',
    eventName: 'IVE 컴백 쇼케이스',
    members: [
      {
        id: '1',
        name: '안유진',
        photos: Array.from({ length: 8 }, (_, i) => ({
          id: `photo-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 200}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        smileDetectionPhotos: Array.from({ length: 4 }, (_, i) => ({
          id: `smile-1-${i}`,
          url: `https://picsum.photos/400/200?random=${i + 210}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        realtimePhotos: Array.from({ length: 6 }, (_, i) => ({
          id: `realtime-1-${i}`,
          url: `https://picsum.photos/400/300?random=${i + 220}`,
          memberId: '1',
          timestamp: new Date().toISOString()
        })),
        videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
      }
    ],
    smileDetectionCompleted: true
  }
];

// 여기까지 임시 mock 데이터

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

  // 내 아카이브 목록 조회 (임시 mock 데이터 사용)
  getMyArchives: async (): Promise<{ success: boolean; data: Photobook[] }> => {
    // TODO: 백엔드 CORS 정책 해결 후 실제 API 호출로 변경
    // const response = await apiClient.get('/events/my-archives');
    // return response.data;
    
    // 임시로 mock 데이터 반환 (개발 환경에서 테스트용)
    console.log('⚠️ Mock 데이터 사용 중 - 백엔드 CORS 정책 해결 후 실제 API로 변경 필요');
    
    // 실제 API 호출을 시뮬레이션하기 위한 지연
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      data: mockArchives
    };
  },

  // 아카이브 상세 조회 (임시 mock 데이터 사용)
  getArchiveDetail: async (id: string): Promise<{ success: boolean; data: Photobook }> => {
    // TODO: 백엔드 CORS 정책 해결 후 실제 API 호출로 변경
    // const response = await apiClient.get(`/events/archives/${id}`);
    // return response.data;
    
    // 임시로 mock 데이터 반환 (개발 환경에서 테스트용)
    console.log('⚠️ Mock 데이터 사용 중 - 백엔드 CORS 정책 해결 후 실제 API로 변경 필요');
    
    // 실제 API 호출을 시뮬레이션하기 위한 지연
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const archive = mockArchives.find(item => item.id === id);
    if (!archive) {
      throw new Error('아카이브를 찾을 수 없습니다.');
    }
    
    return {
      success: true,
      data: archive
    };
  },
}; 