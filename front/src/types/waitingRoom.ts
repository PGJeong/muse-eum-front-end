// src/types/waitingRoom.ts

export interface Connection {
  connectionId: string
  token: string
  role: string
  status: string
  clientData: string
  createAt: number
  activeAt: number
}

export interface WaitingRoomInfo {
  waitingRoomId: string
  eventId: number
  managerUuid: string
  status: string
  createdAt: string
  activeAt: number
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

export interface WaitingRoomErrorResponse {
  httpStatus: string
  isSuccess: boolean
  message: string
  code: number
  result: null
}
