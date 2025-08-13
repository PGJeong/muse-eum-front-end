// src/api/archive.ts

import apiClient from './axios'
import type {
  Photobook,
  PhotobookListResponse,
  PaginatedPhotobookListResponse,
  SmileStatusResponse,
  SmileCandidatesResponse,
  SmileFinalResponse,
  SmileSelectionRequest,
  SmileSelectionResponse,
  SmileStatusUpdateResponse,
  LivePhotosResponse,
  VideoResponse,
  EventArtistsResponse
} from '@/types/photobook'

export const archiveAPI = {
  /**
   * 내 아카이브 목록 조회
   */
  getMyArchives: async (): Promise<PhotobookListResponse> => {
    const response = await apiClient.get('/photobooks')
    return response.data
  },

  /**
   * 아카이브 상세 조회
   */
  getArchiveDetail: async (photobookId: string): Promise<Photobook> => {
    const response = await apiClient.get(`/photobooks/${photobookId}`)
    return response.data
  },

  /**
   * 포토북 페이지네이션 목록 조회 (최신 순, 오래된 순)
   */
  getPaginatedPhotobooks: async (
    cursor?: number,
    sort?: 'latest' | 'oldest'
  ): Promise<PaginatedPhotobookListResponse> => {
    const params = new URLSearchParams()
    if (cursor) {
      params.append('cursor', cursor.toString())
    }
    if (sort) {
      params.append('sort', sort)
    }
    const response = await apiClient.get(`/photobooks/page?${params.toString()}`)
    return response.data
  },

  /**
   * 웃음탐지 이미지 선택 여부 조회
   */
  getSmileStatus: async (photobookId: string): Promise<SmileStatusResponse> => {
    const response = await apiClient.get(`/photobooks/${photobookId}/smile/status`)
    return response.data
  },

  /**
   * 웃음탐지 이미지 아티스트별 선택 전 조회 (8장)
   */
  getSmileCandidates: async (photobookId: string, artistUuid?: string): Promise<SmileCandidatesResponse> => {
    const params = new URLSearchParams()
    if (artistUuid) {
      params.append('artistUuid', artistUuid)
    }
    const response = await apiClient.get(`/photobooks/${photobookId}/smile/candidates?${params.toString()}`)
    return response.data
  },

  /**
   * 웃음탐지 네컷사진 선택 후 저장(1장) * 8회
   */
  saveSmileSelection: async (
    photobookId: string,
    data: SmileSelectionRequest
  ): Promise<SmileSelectionResponse> => {
    const response = await apiClient.put(`/photobooks/${photobookId}/smile/status`, data)
    return response.data
  },

  /**
   * 웃음탐지 이미지 선택 후 상태 변경(완료)
   */
  updateSmileStatus: async (photobookId: string): Promise<SmileStatusUpdateResponse> => {
    const response = await apiClient.put(`/photobooks/${photobookId}/smile/status`)
    return response.data
  },

  /**
   * 웃음탐지 네컷사진 선택 후 조회(멤버당 1장)
   */
  getSmileFinal: async (photobookId: string, artistUuid?: string): Promise<SmileFinalResponse> => {
    const params = new URLSearchParams()
    if (artistUuid) {
      params.append('artist', artistUuid)
    }
    const response = await apiClient.get(`/photobooks/${photobookId}/smile?${params.toString()}`)
    return response.data
  },

  /**
   * 웃음탐지 이미지 저장
   */
  saveSmileImage: async (photobookId: string, artistUuid: string, imageData: string): Promise<any> => {
    // FormData를 사용하여 multipart/form-data로 전송
    const formData = new FormData()
    formData.append('photobookId', photobookId)
    formData.append('artistUuid', artistUuid)
    
    // base64 데이터를 Blob으로 변환하여 파일로 전송
    const base64Response = await fetch(imageData)
    const blob = await base64Response.blob()
    formData.append('image', blob, 'smile-image.jpg')
    
    const response = await apiClient.post(`/photobooks/smile`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  /**
   * 실시간 기념사진 조회 (멤버별)
   */
  getLivePhotos: async (photobookId: string, artistUuid?: string): Promise<LivePhotosResponse> => {
    const params = new URLSearchParams()
    if (artistUuid) {
      params.append('artistUuid', artistUuid)
    }
    const response = await apiClient.get(`/photobooks/${photobookId}/live?${params.toString()}`)
    return response.data
  },

  /**
   * 전체 영상 다시보기 조회 (멤버별)
   */
  getVideos: async (photobookId: string, artistUuid?: string): Promise<VideoResponse> => {
    const params = new URLSearchParams()
    if (artistUuid) {
      params.append('artistUuid', artistUuid)
    }
    const response = await apiClient.get(`/photobooks/${photobookId}/video?${params.toString()}`)
    return response.data
  },

  /**
   * 행사 참여 아티스트 목록 조회
   */
  getEventArtists: async (eventId: string): Promise<EventArtistsResponse> => {
    const response = await apiClient.get(`/events/${eventId}/artists`)
    return response.data
  },
} 

