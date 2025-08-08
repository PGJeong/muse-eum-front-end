// src/api/archive.ts

import apiClient from './axios'
import type { Photobook, PhotobookListResponse } from '@/types/photobook'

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
  getArchiveDetail: async (
    id: string,
  ): Promise<{ success: boolean; data: Photobook }> => {
    const response = await apiClient.get(`/photobooks/${id}/smile/status`)
    return response.data
  },
} 