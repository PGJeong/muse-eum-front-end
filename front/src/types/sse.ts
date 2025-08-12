// types/sse.ts
export interface EventPayload {
  type: string
  data: any
}

export interface SseEventData {
  id: string
  event: string
  data: string
}

export const SseEventType = {
  SSE_CONNECTED: 'SSE connected',
  NEXT_ARTIST_TOKEN: 'NEXT_ARTIST_TOKEN',
  QUEUE_UPDATE: 'QUEUE_UPDATE',
  YOUR_TURN: 'YOUR_TURN',
  ROOM_STATUS: 'ROOM_STATUS',
  FAN_JOINED: 'FAN_JOINED',
} as const

export const UserType = {
  FAN: 'FAN',
  MANAGER: 'MANAGER',
  ARTIST: 'ARTIST',
} as const
