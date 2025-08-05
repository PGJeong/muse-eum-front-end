// src/types/waitingRoom.ts

export interface Connection {
  connectionId: string
  token: string
  role: string
  status: string
  clientData: string | null
  createAt: number | null
  activeAt: number | null
}

export interface WaitingRoomInfo {
  waitingRoomId: string
  eventId: number
  managerUuid: string
  status: string
  createdAt: string
  activeAt: number | null
  waitingRoomQueueKey: string
}

export interface WaitingRoomResponse {
  httpStatus: {
    error: boolean
    is4xxClientError: boolean
    is5xxServerError: boolean
    is1xxInformational: boolean
    is2xxSuccessful: boolean
    is3xxRedirection: boolean
  }
  isSuccess: boolean
  message: string
  code: number
  result: {
    connection: Connection
    waitingRoomInfo: WaitingRoomInfo
  }
}

// 팬용 토큰 발급 응답 (매니저 응답과 거의 동일하지만 별도 타입으로 관리)
export interface FanTokenResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: {
    connectionId: string
    token: string
    role: string
    status: string
    clientData: string | null
    createAt: number | null
    activeAt: number | null
  }
}

export interface WaitingRoomErrorResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: null
}
