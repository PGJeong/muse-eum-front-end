// src/api/scriptApi.ts
import apiClient from './axios'

// 공통 응답 타입
interface BaseApiResponse<T> {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: T
}

// 스크립트 목록 조회 응답 타입
export interface EventScriptsResult {
  eventName: string
  scripts: Array<{
    artistUuid: string
    content: string
  }>
}

// 아티스트별 대본 조회 응답 타입
export interface ArtistScriptResult {
  artistUuid: string
  content: string
}

// 스크립트 어시스턴트 요청 타입
export interface ScriptAssistantRequest {
  fanUuid: string
  artistUuid: string
  question: string
}

// 스크립트 어시스턴트 응답 타입
export interface ScriptAssistantResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: string
}

export const scriptAPI = {
  // 전체 대본 목록 조회: events/{eventId}/scripts
  async getEventScripts(eventId: number) {
    const { data } = await apiClient.get<BaseApiResponse<EventScriptsResult>>(
      `/events/${eventId}/scripts`,
    )
    return data
  },

  // 아티스트별 대본 조회: events/{eventId}/scripts/artists/{artistUuid}
  async getArtistScript(eventId: number, artistUuid: string) {
    const { data } = await apiClient.get<BaseApiResponse<ArtistScriptResult>>(
      `/events/${eventId}/scripts/artists/${artistUuid}`,
    )
    return data
  },

  // 대본 수정: events/{eventId}/scripts, body: { artistUuid, content }
  async updateArtistScript(eventId: number, params: { artistUuid: string; content: string }) {
    const { data } = await apiClient.put<BaseApiResponse<null>>(
      `/events/${eventId}/scripts`,
      params,
    )
    return data
  },

  // 아티스트 대본 존재 여부 확인: events/{eventId}/scripts/artists/{artistUuid}/exist
  async checkArtistScriptExist(eventId: number, artistUuid: string) {
    const { data } = await apiClient.get<BaseApiResponse<{ exists: boolean }>>(
      `/events/${eventId}/scripts/artists/${artistUuid}/exist`,
    )
    return data
  },

  // 아티스트 대본 생성: events/{eventId}/scripts/artists/{artistUuid}
  async createArtistScript(eventId: number, artistUuid: string) {
    const { data } = await apiClient.post<BaseApiResponse<ArtistScriptResult>>(
      `/events/${eventId}/scripts/artists/${artistUuid}`,
      { artistUuid, content: '' }
    )
    return data
  },

  // 스크립트 어시스턴트 API: events/script-assistant
  async getScriptAssistant(request: ScriptAssistantRequest) {
    const { data } = await apiClient.post<ScriptAssistantResponse>(
      `/events/script-assistant`,
      request,
    )
    return data
  },
}

export type { BaseApiResponse }

// Backward compatibility alias
export const scriptApi = scriptAPI
