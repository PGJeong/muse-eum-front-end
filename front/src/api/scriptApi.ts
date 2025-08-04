// src/api/scriptApi.ts
export interface ScriptResponse {
  httpStatus: {
    error: boolean;
    isXxxClientError: boolean;
    isXxxServerError: boolean;
    isXxxInformational: boolean;
    isXxxSuccessful: boolean;
    isXxxRedirection: boolean;
  };
  isSuccess: boolean;
  message: string;
  code: number;
  result: ScriptItem[];
}

export interface ScriptItem {
  id?: number;
  content: string;
  speaker?: string;
  timestamp?: string;
  order?: number;
}

export const scriptApi = {
  async fetchEventScripts(
    eventId: number,
    artists: string,
  ): Promise<ScriptItem[]> {
    try {
      const response = await fetch(
        `/api/v1/events/${eventId}/scripts?artists=${encodeURIComponent(artists)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        },
      );

      const data: ScriptResponse = await response.json();

      if (data.isSuccess) {
        return data.result || [];
      } else {
        throw new Error(data.message || 'API 호출 실패');
      }
    } catch (error) {
      console.error('스크립트 로딩 실패:', error);
      throw error;
    }
  },
};
